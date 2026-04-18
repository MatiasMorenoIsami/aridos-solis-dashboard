const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

router.use(requireAuth);

/** Producción histórica (últimos N días, por defecto 30) */
router.get('/produccion', (req, res) => {
  const dias = Number(req.query.dias || 30);
  const rows = db.prepare(`
    SELECT fecha,
           SUM(m3_producidos)   AS m3,
           SUM(meta_m3)         AS meta,
           SUM(horas_operacion) AS h_op,
           SUM(horas_detencion) AS h_det,
           SUM(combustible_lt)  AS comb
    FROM produccion
    WHERE fecha >= date('now','localtime', ?)
    GROUP BY fecha
    ORDER BY fecha ASC
  `).all(`-${dias} days`);
  res.json(rows);
});

/** Fallas más frecuentes (agrupa por área/equipo) */
router.get('/fallas', (req, res) => {
  const dias = Number(req.query.dias || 30);
  const porArea = db.prepare(`
    SELECT area, COUNT(*) AS n
    FROM problemas
    WHERE fecha >= date('now','localtime', ?)
    GROUP BY area ORDER BY n DESC
  `).all(`-${dias} days`);

  const porEquipo = db.prepare(`
    SELECT COALESCE(e.nombre, '— sin equipo —') AS equipo,
           COUNT(*) AS n
    FROM problemas p LEFT JOIN equipos e ON e.id = p.equipo_id
    WHERE p.fecha >= date('now','localtime', ?)
    GROUP BY equipo ORDER BY n DESC
  `).all(`-${dias} days`);

  const repetitivas = db.prepare(`
    SELECT problema, COUNT(*) AS n
    FROM problemas
    WHERE fecha >= date('now','localtime', ?)
    GROUP BY problema
    HAVING n >= 2
    ORDER BY n DESC LIMIT 10
  `).all(`-${dias} days`);

  res.json({ porArea, porEquipo, repetitivas });
});

/** Disponibilidad mecánica por equipo (últimos N días) */
router.get('/disponibilidad', (req, res) => {
  // Aproximación: cada equipo parte al 100%.
  // Por cada problema "Abierto/En proceso" resta 10%; por "Cerrado" resta 2% (por tiempo detenido).
  // Se castiga fuertemente si estado actual = Detenido.
  const dias = Number(req.query.dias || 30);
  const base = db.prepare(`
    SELECT e.id, e.nombre, e.tipo, e.estado,
           (SELECT COUNT(*) FROM problemas p
              WHERE p.equipo_id = e.id
              AND p.fecha >= date('now','localtime', ?)
              AND p.estado IN ('Abierto','En proceso')) AS fallas_activas,
           (SELECT COUNT(*) FROM problemas p
              WHERE p.equipo_id = e.id
              AND p.fecha >= date('now','localtime', ?)
              AND p.estado = 'Cerrado') AS fallas_cerradas
    FROM equipos e
    ORDER BY e.tipo, e.nombre
  `).all(`-${dias} days`, `-${dias} days`);

  const rows = base.map(r => {
    let uptime = 100 - (r.fallas_activas * 10) - (r.fallas_cerradas * 2);
    if (r.estado === 'Detenido') uptime -= 25;
    if (r.estado === 'Observación') uptime -= 5;
    uptime = Math.max(0, Math.min(100, uptime));
    return { ...r, uptime };
  });

  const promedio = rows.length
    ? Math.round(rows.reduce((a, b) => a + b.uptime, 0) / rows.length)
    : 0;

  res.json({ promedio, equipos: rows });
});

module.exports = router;
