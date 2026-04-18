require('dotenv').config();
const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = Number(process.env.PORT || 4000);
const HOST = process.env.HOST || '0.0.0.0';

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use((req, _res, next) => {
  const t = new Date().toISOString().slice(11, 19);
  console.log(`[${t}] ${req.method} ${req.url}`);
  next();
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'aridos-solis-backend', time: new Date().toISOString() });
});

// Rutas
app.use('/api/auth',         require('./routes/auth'));
app.use('/api/produccion',   require('./routes/produccion'));
app.use('/api/equipos',      require('./routes/equipos'));
app.use('/api/problemas',    require('./routes/problemas'));
app.use('/api/mantenciones', require('./routes/mantenciones'));
app.use('/api/dashboard',    require('./routes/dashboard'));
app.use('/api/kpis',         require('./routes/kpis'));

// Servir frontend compilado si existe
const frontDist = path.join(__dirname, '..', '..', 'frontend', 'dist');
if (fs.existsSync(frontDist)) {
  app.use(express.static(frontDist));
  app.get('*', (_req, res) => res.sendFile(path.join(frontDist, 'index.html')));
}

app.use((err, _req, res, _next) => {
  console.error('❌', err);
  res.status(500).json({ error: err.message || 'Error interno' });
});

app.listen(PORT, HOST, () => {
  console.log(`\n🚧 Áridos Solís API`);
  console.log(`   Escuchando en http://${HOST}:${PORT}`);
  console.log(`   Health:        http://localhost:${PORT}/api/health\n`);
});
