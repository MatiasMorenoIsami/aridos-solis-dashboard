/**
 * Middleware de auth muy simple basado en un header "x-user-id".
 * Para una red LAN cerrada es suficiente. Para escalar, migrar a JWT.
 */
const db = require('../db');

function requireAuth(req, res, next) {
  const userId = req.headers['x-user-id'];
  if (!userId) return res.status(401).json({ error: 'No autenticado' });
  const user = db.prepare('SELECT id, username, nombre, rol FROM usuarios WHERE id = ? AND activo = 1').get(userId);
  if (!user) return res.status(401).json({ error: 'Sesión inválida' });
  req.user = user;
  next();
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'No autenticado' });
    if (!roles.includes(req.user.rol)) {
      return res.status(403).json({ error: 'Permisos insuficientes' });
    }
    next();
  };
}

module.exports = { requireAuth, requireRole };
