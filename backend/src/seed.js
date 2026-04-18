/**
 * Seed inicial: crea usuarios, equipos y datos de ejemplo
 * para poder probar el sistema apenas lo instalas.
 *
 *   npm run seed
 */
require('dotenv').config();
const db = require('./db');

console.log('→ Sembrando datos de ejemplo...');

db.exec('DELETE FROM mantenciones; DELETE FROM problemas; DELETE FROM produccion; DELETE FROM equipos; DELETE FROM usuarios;');

// ---------- USUARIOS ----------
const insUser = db.prepare(`
  INSERT INTO usuarios (username, password, nombre, rol)
  VALUES (?, ?, ?, ?)
`);
insUser.run('admin',      'admin123', 'Administrador',   'admin');
insUser.run('operador',   'oper123',  'Jefe Operaciones', 'operaciones');
insUser.run('mantencion', 'mant123',  'Jefe Mantención', 'mantencion');

// ---------- EQUIPOS ----------
const insEq = db.prepare(`
  INSERT INTO equipos
    (nombre, tipo, modelo, estado, horas_uso, ultima_mantencion, proxima_mantencion, observacion)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);

const hoy = new Date();
const iso = (d) => d.toISOString().slice(0, 10);
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

const equipos = [
  ['Chancador Primario PEX-1', 'chancador', 'PEX 250x1000', 'Operativo',   12840, iso(addDays(hoy, -25)), iso(addDays(hoy, 5)),   'Amperaje estable'],
  ['Cono PYB900',              'cono',      'PYB900',        'Observación', 9420,  iso(addDays(hoy, -40)), iso(addDays(hoy, -2)),  'Revisar nivel de aceite - mantención vencida'],
  ['Harnero Vibratorio 2YK1548','harnero',  '2YK1548',       'Operativo',   7810,  iso(addDays(hoy, -15)), iso(addDays(hoy, 15)),  'OK'],
  ['Correa Transportadora CT-01','correa',  'B800x40m',      'Operativo',   15200, iso(addDays(hoy, -10)), iso(addDays(hoy, 20)),  'OK'],
  ['Correa Transportadora CT-02','correa',  'B800x60m',      'Detenido',    14980, iso(addDays(hoy, -60)), iso(addDays(hoy, 1)),   'Rodillo cambio - esperando repuesto'],
  ['Cargador Frontal CAT 966H', 'cargador', 'CAT 966H',      'Operativo',   22100, iso(addDays(hoy, -12)), iso(addDays(hoy, 18)),  'OK'],
  ['Cargador Frontal VOLVO L120','cargador','VOLVO L120H',   'Operativo',   18500, iso(addDays(hoy, -8)),  iso(addDays(hoy, 22)),  'OK'],
  ['Excavadora CAT 336',        'excavadora','CAT 336',      'Operativo',   11230, iso(addDays(hoy, -20)), iso(addDays(hoy, 10)),  'OK'],
  ['Excavadora KOMATSU PC300',  'excavadora','PC300-8',      'Observación', 13700, iso(addDays(hoy, -30)), iso(addDays(hoy, 0)),   'Filtro hidráulico a revisar'],
];
equipos.forEach(e => insEq.run(...e));

const equipoIds = db.prepare('SELECT id, nombre FROM equipos').all();
const findEq = (nombre) => equipoIds.find(e => e.nombre.includes(nombre))?.id;

// ---------- PRODUCCIÓN (últimos 14 días) ----------
const insProd = db.prepare(`
  INSERT INTO produccion
    (fecha, turno, jefe_turno, m3_producidos, meta_m3, horas_operacion, horas_detencion, combustible_lt, observaciones)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const jefes = ['Carlos Pérez', 'Luis Muñoz', 'Rodrigo Soto', 'Felipe Araya'];
const obsPool = [
  'Turno normal, sin novedad.',
  'Detención breve por limpieza de harnero.',
  'Atraso 40 min por falla en correa CT-02.',
  'Cambio de frente de carga, bajo rendimiento primera hora.',
  'Excelente rendimiento, material seco.',
];

for (let i = 13; i >= 0; i--) {
  const f = iso(addDays(hoy, -i));
  const meta = 1200;
  const m3   = Math.round((900 + Math.random() * 500) * 10) / 10;
  const hOp  = Math.round((8 + Math.random() * 4) * 10) / 10;
  const hDet = Math.round((Math.random() * 2.5) * 10) / 10;
  const comb = Math.round(250 + Math.random() * 120);
  const turno = ['Día', 'Noche'][i % 2];
  insProd.run(
    f, turno,
    jefes[i % jefes.length],
    m3, meta, hOp, hDet, comb,
    obsPool[i % obsPool.length]
  );
}

// ---------- PROBLEMAS (últimos 7 días) ----------
const insProb = db.prepare(`
  INSERT INTO problemas (fecha, hora, area, equipo_id, problema, accion, responsable, estado)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);
const problemasDemo = [
  [iso(addDays(hoy,  0)), '08:15', 'Chancado', findEq('PEX'),     'Alza de amperaje en motor primario',        'Se reduce alimentación y se monitorea', 'Luis Muñoz',    'En proceso'],
  [iso(addDays(hoy,  0)), '10:40', 'Correas',  findEq('CT-02'),   'Correa detenida por falla de rodillo',      'Se solicita repuesto a bodega',         'Rodrigo Soto',  'Abierto'],
  [iso(addDays(hoy, -1)), '14:05', 'Patio',    null,              'Falta de material en frente de carga',      'Se traslada excavadora a cerro 2',      'Felipe Araya',  'Cerrado'],
  [iso(addDays(hoy, -1)), '16:20', 'Chancado', findEq('PYB900'),  'Vibración anormal en cono',                 'Se revisa nivel de aceite',             'Luis Muñoz',    'Cerrado'],
  [iso(addDays(hoy, -2)), '09:10', 'Correas',  findEq('CT-01'),   'Desalineación correa CT-01',                'Ajuste de polea de cola',               'Rodrigo Soto',  'Cerrado'],
  [iso(addDays(hoy, -3)), '11:30', 'Carguío',  findEq('VOLVO'),   'Cargador con pérdida de fuerza hidráulica', 'Se revisa bomba - cambio de filtro',    'Carlos Pérez',  'Cerrado'],
  [iso(addDays(hoy, -5)), '07:50', 'Harnero',  findEq('Harnero'), 'Malla rota en harnero',                     'Cambio de malla superior',              'Rodrigo Soto',  'Cerrado'],
];
problemasDemo.forEach(p => insProb.run(...p));

// ---------- MANTENCIONES ----------
const insMant = db.prepare(`
  INSERT INTO mantenciones
    (equipo_id, tipo, prioridad, fecha_prog, fecha_real, responsable, descripcion, estado)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);
const mants = [
  [findEq('PEX'),     'Preventiva', 'Media', iso(addDays(hoy, 5)),   null, 'Juan Reyes',     'Engrase y revisión de muelas',           'Pendiente'],
  [findEq('PYB900'),  'Correctiva', 'Alta',  iso(addDays(hoy, -2)),  null, 'Juan Reyes',     'Cambio de aceite hidráulico - VENCIDA',  'Vencida'],
  [findEq('Harnero'), 'Preventiva', 'Baja',  iso(addDays(hoy, 15)),  null, 'Diego Fuentes',  'Cambio de malla inferior',               'Pendiente'],
  [findEq('CT-01'),   'Preventiva', 'Media', iso(addDays(hoy, 20)),  null, 'Diego Fuentes',  'Revisión de rodillos y tensado',         'Pendiente'],
  [findEq('CT-02'),   'Correctiva', 'Alta',  iso(addDays(hoy, 1)),   null, 'Diego Fuentes',  'Cambio de rodillos en sección central',  'Pendiente'],
  [findEq('CAT 966H'),'Preventiva', 'Media', iso(addDays(hoy, 18)),  null, 'Juan Reyes',     'Cambio de filtros y aceite motor',       'Pendiente'],
  [findEq('VOLVO'),   'Preventiva', 'Baja',  iso(addDays(hoy, -10)), iso(addDays(hoy, -8)), 'Juan Reyes', 'Cambio de aceite y filtros', 'Completada'],
  [findEq('CAT 336'), 'Preventiva', 'Media', iso(addDays(hoy, 10)),  null, 'Diego Fuentes',  'Engrase general y revisión orugas',      'Pendiente'],
  [findEq('KOMATSU'), 'Correctiva', 'Alta',  iso(addDays(hoy, 0)),   null, 'Diego Fuentes',  'Filtro hidráulico a cambiar',            'En curso'],
];
mants.forEach(m => insMant.run(...m));

console.log('✓ Usuarios:     ', db.prepare('SELECT COUNT(*) c FROM usuarios').get().c);
console.log('✓ Equipos:      ', db.prepare('SELECT COUNT(*) c FROM equipos').get().c);
console.log('✓ Producción:   ', db.prepare('SELECT COUNT(*) c FROM produccion').get().c);
console.log('✓ Problemas:    ', db.prepare('SELECT COUNT(*) c FROM problemas').get().c);
console.log('✓ Mantenciones: ', db.prepare('SELECT COUNT(*) c FROM mantenciones').get().c);
console.log('\nListo. Usuarios de prueba:');
console.log('  admin / admin123');
console.log('  operador / oper123');
console.log('  mantencion / mant123');
