const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

router.use(requireAuth);

// Recalcular estado "Vencida" para las pendientes con fecha pasada
function refreshEstados() {
  db.prepare(`
    UPDATE mantenciones
    SET estado = 'Vencida'
    WHERE estado = 'Pendiente' AND fecha_prog < date('now','localtime')
  `).run();
}

router.get('/', (req, res) => {
  refreshEstados();
  const { estado, tipo, equipo_id, desde, hasta, limit = 300 } = req.query;
  let sql = `
    SELECT m.*, e.nombre AS equipo_nombre, e.tipo AS equipo_tipo
    FROM mantenciones m JOIN equipos e ON e.id = m.equipo_id
    WHERE 1=1
  `;
  const params = [];
  if (estado)    { sql += ' AND m.estado = ?';     params.push(estado); }
  if (tipo)      { sql += ' AND m.tipo = ?';       params.push(tipo); }
  if (equipo_id) { sql += ' AND m.equipo_id = ?';  params.push(equipo_id); }
  if (desde)     { sql += ' AND m.fecha_prog >= ?';params.push(desde); }
  if (hasta)     { sql += ' AND m.fecha_prog <= ?';params.push(hasta); }
  sql += ' ORDER BY m.fecha_prog ASC LIMIT ?';
  params.push(Number(limit));
  res.json(db.prepare(sql).all(...params));
});

router.post('/', (req, res) => {
  const {
    equipo_id, tipo, prioridad,
    fecha_prog, fecha_real = null,
    responsable, descripcion, estado = 'Pendiente'
  } = req.body || {};
  if (!equipo_id || !tipo || !prioridad || !fecha_prog || !responsable || !descripcion) {
    return res.status(400).json({ error: 'Faltan campos obligatorios' });
  }
  const r = db.prepare(`
    INSERT INTO mantenciones
      (equipo_id, tipo, prioridad, fecha_prog, fecha_real, responsable, descripcion, estado)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(equipo_id, tipo, prioridad, fecha_prog, fecha_real, responsable, descripcion, estado);
  res.status(201).json(db.prepare('SELECT * FROM mantenciones WHERE id = ?').get(r.lastInsertRowid));
});

router.put('/:id', (req, res) => {
  const actual = db.prepare('SELECT * FROM mantenciones WHERE id = ?').get(req.params.id);
  if (!actual) return res.status(404).json({ error: 'No encontrado' });
  const n = { ...actual, ...req.body };
  db.prepare(`
    UPDATE mantenciones SET
      equipo_id=?, tipo=?, prioridad=?, fecha_prog=?, fecha_real=?,
      responsable=?, descripcion=?, estado=?
    WHERE id=?
  `).run(n.equipo_id, n.tipo, n.prioridad, n.fecha_prog, n.fecha_real, n.responsable, n.descripcion, n.estado, req.params.id);
  res.json(db.prepare('SELECT * FROM mantenciones WHERE id = ?').get(req.params.id));
});

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM mantenciones WHERE id = ?').run(req.params.id);
  res.status(204).end();
});

module.exports = router;
