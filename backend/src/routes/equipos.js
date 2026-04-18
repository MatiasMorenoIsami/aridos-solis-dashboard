const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

router.use(requireAuth);

router.get('/', (req, res) => {
  const rows = db.prepare('SELECT * FROM equipos ORDER BY tipo, nombre').all();
  res.json(rows);
});

router.get('/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM equipos WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'No encontrado' });
  res.json(row);
});

router.post('/', (req, res) => {
  const {
    nombre, tipo, modelo = '', estado = 'Operativo',
    horas_uso = 0, ultima_mantencion = null, proxima_mantencion = null, observacion = ''
  } = req.body || {};
  if (!nombre || !tipo) return res.status(400).json({ error: 'nombre y tipo son obligatorios' });
  const r = db.prepare(`
    INSERT INTO equipos (nombre, tipo, modelo, estado, horas_uso, ultima_mantencion, proxima_mantencion, observacion)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(nombre, tipo, modelo, estado, horas_uso, ultima_mantencion, proxima_mantencion, observacion);
  res.status(201).json(db.prepare('SELECT * FROM equipos WHERE id = ?').get(r.lastInsertRowid));
});

router.put('/:id', (req, res) => {
  const actual = db.prepare('SELECT * FROM equipos WHERE id = ?').get(req.params.id);
  if (!actual) return res.status(404).json({ error: 'No encontrado' });
  const n = { ...actual, ...req.body };
  db.prepare(`
    UPDATE equipos SET
      nombre=?, tipo=?, modelo=?, estado=?, horas_uso=?,
      ultima_mantencion=?, proxima_mantencion=?, observacion=?,
      actualizado_en=datetime('now','localtime')
    WHERE id=?
  `).run(n.nombre, n.tipo, n.modelo, n.estado, n.horas_uso, n.ultima_mantencion, n.proxima_mantencion, n.observacion, req.params.id);
  res.json(db.prepare('SELECT * FROM equipos WHERE id = ?').get(req.params.id));
});

// Update rápido sólo de estado
router.patch('/:id/estado', (req, res) => {
  const { estado, observacion } = req.body || {};
  const estadosValidos = ['Operativo', 'Observación', 'Detenido'];
  if (!estadosValidos.includes(estado)) {
    return res.status(400).json({ error: 'Estado inválido' });
  }
  db.prepare(`
    UPDATE equipos SET
      estado = ?,
      observacion = COALESCE(?, observacion),
      actualizado_en = datetime('now','localtime')
    WHERE id = ?
  `).run(estado, observacion ?? null, req.params.id);
  res.json(db.prepare('SELECT * FROM equipos WHERE id = ?').get(req.params.id));
});

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM equipos WHERE id = ?').run(req.params.id);
  res.status(204).end();
});

module.exports = router;
