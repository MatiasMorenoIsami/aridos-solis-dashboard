const express = require('express');
const db = require('../db');
const router = express.Router();

router.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: 'Usuario y contraseña requeridos' });
  const user = db.prepare(`
    SELECT id, username, nombre, rol FROM usuarios
    WHERE username = ? AND password = ? AND activo = 1
  `).get(username, password);
  if (!user) return res.status(401).json({ error: 'Credenciales inválidas' });
  res.json(user);
});

router.get('/me', (req, res) => {
  const userId = req.headers['x-user-id'];
  if (!userId) return res.status(401).json({ error: 'No autenticado' });
  const user = db.prepare('SELECT id, username, nombre, rol FROM usuarios WHERE id = ?').get(userId);
  if (!user) return res.status(401).json({ error: 'Sesión inválida' });
  res.json(user);
});

module.exports = router;
