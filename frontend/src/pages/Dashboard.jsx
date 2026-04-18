import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import KPICard from '../components/KPICard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar, Legend
} from 'recharts';

export default function Dashboard() {
  const [resumen, setResumen] = useState(null);
  const [tend, setTend] = useState([]);
  const [err, setErr] = useState('');

  useEffect(() => {
    (async () => {
      try {
        setResumen(await api.get('/dashboard/resumen'));
        setTend(await api.get('/dashboard/tendencia'));
      } catch (e) { setErr(e.message); }
    })();
  }, []);

  if (err) return <div className="text-red-600">{err}</div>;
  if (!resumen) return <div className="text-industrial-500">Cargando…</div>;

  const cumpl = resumen.produccion.cumplimiento;
  const cumplAccent = cumpl >= 95 ? 'green' : cumpl >= 75 ? 'yellow' : 'red';
  const uptime = resumen.equipos.uptime;
  const uptimeAccent = uptime >= 85 ? 'green' : uptime >= 70 ? 'yellow' : 'red';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-industrial-900">Resumen del día</h1>
        <p className="text-sm text-industrial-500">Métricas operacionales al corte del día {resumen.fecha}.</p>
      </div>

      {/* Alertas rápidas */}
      {(resumen.mantenciones.vencidas > 0 || resumen.equipos.detenidos > 0) && (
        <div className="card border-l-4 border-red-500 bg-red-50">
          <div className="card-body flex flex-wrap gap-x-6 gap-y-1 text-sm">
            {resumen.equipos.detenidos > 0 && (
              <span><strong>{resumen.equipos.detenidos}</strong> equipo(s) detenido(s) · <Link className="underline" to="/equipos">ver</Link></span>
            )}
            {resumen.mantenciones.vencidas > 0 && (
              <span><strong>{resumen.mantenciones.vencidas}</strong> mantención(es) vencida(s) · <Link className="underline" to="/mantenciones">ver</Link></span>
            )}
            {resumen.problemas.abiertos > 0 && (
              <span><strong>{resumen.problemas.abiertos}</strong> problema(s) abierto(s) · <Link className="underline" to="/problemas">ver</Link></span>
            )}
          </div>
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard label="m³ producidos hoy" value={resumen.produccion.m3_hoy} unit={`/ meta ${resumen.produccion.meta_hoy}`} accent="steel" />
        <KPICard label="% cumplimiento"    value={cumpl} unit="%" accent={cumplAccent} />
        <KPICard label="Horas operación"   value={resumen.produccion.horas_operacion} unit="h" accent="steel" sub={`Detención: ${resumen.produccion.horas_detencion} h`} />
        <KPICard label="Combustible"       value={resumen.produccion.combustible} unit="lt" accent="gray" />
        <KPICard label="% Uptime equipos"  value={uptime} unit="%" accent={uptimeAccent}
          sub={`${resumen.equipos.operativos} operativos · ${resumen.equipos.observacion} obs · ${resumen.equipos.detenidos} detenidos`} />
        <KPICard label="Mant. próximas (7d)" value={resumen.mantenciones.proximas_7d} accent={resumen.mantenciones.proximas_7d > 0 ? 'yellow' : 'green'} />
        <KPICard label="Mant. vencidas"      value={resumen.mantenciones.vencidas} accent={resumen.mantenciones.vencidas > 0 ? 'red' : 'green'} />
        <KPICard label="Problemas hoy"       value={resumen.problemas.hoy} accent={resumen.problemas.hoy > 0 ? 'yellow' : 'green'}
          sub={`Abiertos: ${resumen.problemas.abiertos}`} />
      </div>

      {/* Tendencia */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card">
          <div className="card-header"><h2 className="font-semibold">Producción vs Meta · últimos 14 días</h2></div>
          <div className="card-body h-72">
            <ResponsiveContainer>
              <LineChart data={tend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e9f0" />
                <XAxis dataKey="fecha" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="m3"   name="m³ producidos" stroke="#1d4ed8" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="meta" name="Meta m³"       stroke="#9fb1c7" strokeWidth={2} strokeDasharray="4 4" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header"><h2 className="font-semibold">Horas operación vs detención</h2></div>
          <div className="card-body h-72">
            <ResponsiveContainer>
              <BarChart data={tend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e9f0" />
                <XAxis dataKey="fecha" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="h_op"  name="Operación" fill="#2563eb" stackId="a" />
                <Bar dataKey="h_det" name="Detención" fill="#dc2626" stackId="a" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Estado equipos */}
      <div className="card">
        <div className="card-header"><h2 className="font-semibold">Estado general de equipos</h2></div>
        <div className="card-body grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <div className="text-industrial-500 text-xs uppercase">Total</div>
            <div className="text-2xl font-bold">{resumen.equipos.total}</div>
          </div>
          <div>
            <div className="text-industrial-500 text-xs uppercase">Operativos</div>
            <div className="text-2xl font-bold text-emerald-600">{resumen.equipos.operativos}</div>
          </div>
          <div>
            <div className="text-industrial-500 text-xs uppercase">En observación</div>
            <div className="text-2xl font-bold text-amber-600">{resumen.equipos.observacion}</div>
          </div>
          <div>
            <div className="text-industrial-500 text-xs uppercase">Detenidos</div>
            <div className="text-2xl font-bold text-red-600">{resumen.equipos.detenidos}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
