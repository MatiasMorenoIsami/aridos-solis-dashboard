const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

router.use(requireAuth);

// Listar (con filtro opcional por fecha desde/hasta)
router.get('/', (req, res) => {
  const { desde, hasta, limit = 100 } = req.query;
  let sql = 'SELECT * FROM produccion WHERE 1=1';
  const params = [];
  if (desde) { sql += ' AND fecha >= ?'; params.push(desde); }
  if (hasta) { sql += ' AND fecha <= ?'; params.push(hasta); }
  sql += ' ORDER BY fecha DESC, id DESC LIMIT ?';
  params.push(Number(limit));
  res.json(db.prepare(sql).all(...params));
});

router.get('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM produccion WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'No encontrado' });
  res.json(row);
});

router.post('/', (req, res) => {
  const {
    fecha, turno, jefe_turno,
    m3_producidos = 0, meta_m3 = 0,
    horas_operacion = 0, horas_detencion = 0,
    combustible_lt = 0, observaciones = ''
  } = req.body || {};
  if (!fecha || !turno || !jefe_turno) {
    return res.status(400).json({ error: 'fecha, turno y jefe_turno son obligatorios' });
  }
  const r = db.prepare(`
    INSERT INTO produccion
      (fecha, turno, jefe_turno, m3_producidos, meta_m3, horas_operacion, horas_detencion, combustible_lt, observaciones)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(fecha, turno, jefe_turno, m3_producidos, meta_m3, horas_operacion, horas_detencion, combustible_lt, observaciones);
  res.status(201).json(db.prepare('SELECT * FROM produccion WHERE id = ?').get(r.lastInsertRowid));
});

router.put('/:id', (req, res) => {
  const actual = db.prepare('SELECT * FROM produccion WHERE id = ?').get(req.params.id);
  if (!actual) return res.status(404).json({ error: 'No encontrado' });
  const nuevo = { ...actual, ...req.body };
  db.prepare(`
    UPDATE produccion SET
      fecha=?, turno=?, jefe_turno=?, m3_producidos=?, meta_m3=?,
      horas_operacion=?, horas_detencion=?, combustible_lt=?, observaciones=?
    WHERE id=?
  `).run(
    nuevo.fecha, nuevo.turno, nuevo.jefe_turno, nuevo.m3_producidos, nuevo.meta_m3,
    nuevo.horas_operacion, nuevo.horas_detencion, nuevo.combustible_lt, nuevo.observaciones,
    req.params.id
  );
  res.json(db.prepare('SELECT * FROM produccion WHERE id = ?').get(req.params.id));
});

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM produccion WHERE id = ?').run(req.params.id);
  res.status(204).end();
});

module.exports = router;
