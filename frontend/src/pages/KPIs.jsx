import { useEffect, useState } from 'react';
import { api } from '../api';
import {
  ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
  BarChart, Bar, Legend
} from 'recharts';

export default function KPIs() {
  const [dias, setDias] = useState(30);
  const [prod, setProd] = useState([]);
  const [fallas, setFallas] = useState({ porArea: [], porEquipo: [], repetitivas: [] });
  const [disp, setDisp] = useState({ promedio: 0, equipos: [] });
  const [err, setErr] = useState('');

  useEffect(() => {
    (async () => {
      try {
        setProd(await api.get(`/kpis/produccion?dias=${dias}`));
        setFallas(await api.get(`/kpis/fallas?dias=${dias}`));
        setDisp(await api.get(`/kpis/disponibilidad?dias=${dias}`));
      } catch (e) { setErr(e.message); }
    })();
  }, [dias]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Historial y KPIs</h1>
        <div>
          <label className="label inline-block mr-2">Rango</label>
          <select className="select inline-block w-auto" value={dias} onChange={e => setDias(+e.target.value)}>
            <option value={7}>Últimos 7 días</option>
            <option value={30}>Últimos 30 días</option>
            <option value={90}>Últimos 90 días</option>
          </select>
        </div>
      </div>

      {err && <div className="text-red-600">{err}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card">
          <div className="card-header"><h2 className="font-semibold">Producción histórica</h2></div>
          <div className="card-body h-72">
            <ResponsiveContainer>
              <LineChart data={prod}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e9f0" />
                <XAxis dataKey="fecha" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip /><Legend />
                <Line type="monotone" dataKey="m3" name="m³" stroke="#1d4ed8" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="meta" name="Meta" stroke="#9fb1c7" strokeDasharray="4 4" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header"><h2 className="font-semibold">Horas operación vs detención</h2></div>
          <div className="card-body h-72">
            <ResponsiveContainer>
              <BarChart data={prod}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e4e9f0" />
                <XAxis dataKey="fecha" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip /><Legend />
                <Bar dataKey="h_op"  name="Operación" fill="#2563eb" stackId="a" />
                <Bar dataKey="h_det" name="Detención" fill="#dc2626" stackId="a" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="card">
          <div className="card-header"><h2 className="font-semibold">Fallas por área</h2></div>
          <div className="card-body">
            {fallas.porArea.length === 0 && <div className="text-industrial-500 text-sm">Sin datos</div>}
            {fallas.porArea.map(r => (
              <div key={r.area} className="flex items-center justify-between py-1 border-b border-industrial-100 last:border-0">
                <span>{r.area}</span>
                <span className="font-semibold">{r.n}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header"><h2 className="font-semibold">Fallas repetitivas (≥ 2 ocurrencias)</h2></div>
          <div className="card-body">
            {fallas.repetitivas.length === 0 && <div className="text-industrial-500 text-sm">Sin repeticiones en el período</div>}
            {fallas.repetitivas.map((r, i) => (
              <div key={i} className="flex items-center justify-between py-1 border-b border-industrial-100 last:border-0">
                <span className="truncate pr-4">{r.problema}</span>
                <span className="font-semibold text-amber-700">× {r.n}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h2 className="font-semibold">Disponibilidad mecánica</h2>
          <span className="text-sm text-industrial-500">Promedio de planta:
            <strong className={`ml-1 ${disp.promedio >= 85 ? 'text-emerald-600' : disp.promedio >= 70 ? 'text-amber-600' : 'text-red-600'}`}>
              {disp.promedio}%
            </strong></span>
        </div>
        <div className="card-body p-0">
          <table className="table">
            <thead><tr>
              <th>Equipo</th><th>Tipo</th><th>Estado actual</th>
              <th className="text-right">Fallas activas</th>
              <th className="text-right">Fallas cerradas</th>
              <th className="text-right">% Disponibilidad</th>
            </tr></thead>
            <tbody>
              {disp.equipos.map(e => {
                const cls = e.uptime >= 85 ? 'bg-emerald-500' : e.uptime >= 70 ? 'bg-amber-500' : 'bg-red-500';
                return (
                  <tr key={e.id}>
                    <td className="font-medium">{e.nombre}</td>
                    <td>{e.tipo}</td>
                    <td>{e.estado}</td>
                    <td className="text-right">{e.fallas_activas}</td>
                    <td className="text-right">{e.fallas_cerradas}</td>
                    <td className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="w-24 h-2 bg-industrial-100 rounded overflow-hidden">
                          <div className={`h-full ${cls}`} style={{ width: `${e.uptime}%` }} />
                        </div>
                        <span className="font-semibold">{e.uptime}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
