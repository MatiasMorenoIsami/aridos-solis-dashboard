const express = require('express');
const db = require('../db');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

router.use(requireAuth);

/**
 * GET /api/dashboard/resumen
 * Métricas del día vigente + comparativa básica
 */
router.get('/resumen', (req, res) => {
  const hoy = new Date().toISOString().slice(0, 10);

  const hoyRow = db.prepare(`
    SELECT
      COALESCE(SUM(m3_producidos),0)   AS m3_hoy,
      COALESCE(SUM(meta_m3),0)         AS meta_hoy,
      COALESCE(SUM(horas_operacion),0) AS h_op_hoy,
      COALESCE(SUM(horas_detencion),0) AS h_det_hoy,
      COALESCE(SUM(combustible_lt),0)  AS comb_hoy
    FROM produccion WHERE fecha = ?
  `).get(hoy);

  const cumplimiento = hoyRow.meta_hoy > 0
    ? Math.round((hoyRow.m3_hoy / hoyRow.meta_hoy) * 100)
    : 0;

  const equiposPorEstado = db.prepare(`
    SELECT estado, COUNT(*) AS n FROM equipos GROUP BY estado
  `).all();

  const totalEquipos = db.prepare('SELECT COUNT(*) c FROM equipos').get().c;
  const operativos   = equiposPorEstado.find(r => r.estado === 'Operativo')?.n || 0;
  const uptime = totalEquipos > 0 ? Math.round((operativos / totalEquipos) * 100) : 0;

  const mantVencidas  = db.prepare(`SELECT COUNT(*) c FROM mantenciones WHERE estado = 'Vencida'`).get().c;
  const mantProximas  = db.prepare(`
    SELECT COUNT(*) c FROM mantenciones
    WHERE estado = 'Pendiente'
      AND fecha_prog BETWEEN date('now','localtime') AND date('now','localtime','+7 days')
  `).get().c;
  const problemasHoy  = db.prepare(`SELECT COUNT(*) c FROM problemas WHERE fecha = ?`).get(hoy).c;
  const problemasAbiertos = db.prepare(`SELECT COUNT(*) c FROM problemas WHERE estado IN ('Abierto','En proceso')`).get().c;

  res.json({
    fecha: hoy,
    produccion: {
      m3_hoy: hoyRow.m3_hoy,
      meta_hoy: hoyRow.meta_hoy,
      cumplimiento,
      horas_operacion: hoyRow.h_op_hoy,
      horas_detencion: hoyRow.h_det_hoy,
      combustible: hoyRow.comb_hoy,
    },
    equipos: {
      total: totalEquipos,
      operativos,
      observacion: equiposPorEstado.find(r => r.estado === 'Observación')?.n || 0,
      detenidos:   equiposPorEstado.find(r => r.estado === 'Detenido')?.n || 0,
      uptime,
    },
    mantenciones: {
      vencidas: mantVencidas,
      proximas_7d: mantProximas,
    },
    problemas: {
      hoy: problemasHoy,
      abiertos: problemasAbiertos,
    },
  });
});

/**
 * GET /api/dashboard/tendencia
 * Últimos 14 días agrupados por fecha
 */
router.get('/tendencia', (req, res) => {
  const rows = db.prepare(`
    SELECT fecha,
           SUM(m3_producidos)   AS m3,
           SUM(meta_m3)         AS meta,
           SUM(horas_operacion) AS h_op,
           SUM(horas_detencion) AS h_det
    FROM produccion
    WHERE fecha >= date('now','localtime','-14 days')
    GROUP BY fecha
    ORDER BY fecha ASC
  `).all();
  res.json(rows);
});

module.exports = router;
