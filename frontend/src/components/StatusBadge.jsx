const map = {
  'Operativo':   'bg-emerald-100 text-emerald-800',
  'Observación': 'bg-amber-100 text-amber-800',
  'Detenido':    'bg-red-100 text-red-800',
  'Abierto':     'bg-red-100 text-red-800',
  'En proceso':  'bg-amber-100 text-amber-800',
  'Cerrado':     'bg-emerald-100 text-emerald-800',
  'Pendiente':   'bg-industrial-200 text-industrial-800',
  'En curso':    'bg-amber-100 text-amber-800',
  'Completada':  'bg-emerald-100 text-emerald-800',
  'Vencida':     'bg-red-100 text-red-800',
  'Alta':        'bg-red-100 text-red-800',
  'Media':       'bg-amber-100 text-amber-800',
  'Baja':        'bg-industrial-200 text-industrial-800',
};

export default function StatusBadge({ value }) {
  return <span className={`badge ${map[value] || 'bg-industrial-200 text-industrial-800'}`}>{value}</span>;
}
