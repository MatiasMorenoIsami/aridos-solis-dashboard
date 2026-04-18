const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

router.use(requireAuth);

router.get('/', (req, res) => {
  const { fecha, desde, hasta, estado, limit = 200 } = req.query;
  let sql = `
    SELECT p.*, e.nombre AS equipo_nombre
    FROM problemas p LEFT JOIN equipos e ON e.id = p.equipo_id
    WHERE 1=1
  `;
  const params = [];
  if (fecha)  { sql += ' AND p.fecha = ?';  params.push(fecha); }
  if (desde)  { sql += ' AND p.fecha >= ?'; params.push(desde); }
  if (hasta)  { sql += ' AND p.fecha <= ?'; params.push(hasta); }
  if (estado) { sql += ' AND p.estado = ?'; params.push(estado); }
  sql += ' ORDER BY p.fecha DESC, p.hora DESC LIMIT ?';
  params.push(Number(limit));
  res.json(db.prepare(sql).all(...params));
});

router.post('/', (req, res) => {
  const {
    fecha, hora, area, equipo_id = null,
    problema, accion = '', responsable,
    estado = 'Abierto'
  } = req.body || {};
  if (!fecha || !hora || !area || !problema || !responsable) {
    return res.status(400).json({ error: 'fecha, hora, area, problema y responsable son obligatorios' });
  }
  const r = db.prepare(`
    INSERT INTO problemas (fecha, hora, area, equipo_id, problema, accion, responsable, estado)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(fecha, hora, area, equipo_id, problema, accion, responsable, estado);
  res.status(201).json(db.prepare('SELECT * FROM problemas WHERE id = ?').get(r.lastInsertRowid));
});

router.put('/:id', (req, res) => {
  const actual = db.prepare('SELECT * FROM problemas WHERE id = ?').get(req.params.id);
  if (!actual) return res.status(404).json({ error: 'No encontrado' });
  const n = { ...actual, ...req.body };
  db.prepare(`
    UPDATE problemas SET
      fecha=?, hora=?, area=?, equipo_id=?, problema=?, accion=?, responsable=?, estado=?
    WHERE id=?
  `).run(n.fecha, n.hora, n.area, n.equipo_id, n.problema, n.accion, n.responsable, n.estado, req.params.id);
  res.json(db.prepare('SELECT * FROM problemas WHERE id = ?').get(req.params.id));
});

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM problemas WHERE id = ?').run(req.params.id);
  res.status(204).end();
});

module.exports = router;
