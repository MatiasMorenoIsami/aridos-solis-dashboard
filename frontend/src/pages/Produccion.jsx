import { useEffect, useState } from 'react';
import { api } from '../api';

const hoy = new Date().toISOString().slice(0, 10);

const empty = {
  fecha: hoy, turno: 'Día', jefe_turno: '',
  m3_producidos: 0, meta_m3: 1200,
  horas_operacion: 0, horas_detencion: 0,
  combustible_lt: 0, observaciones: ''
};

export default function Produccion() {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [err, setErr] = useState('');

  async function load() {
    try { setRows(await api.get('/produccion?limit=50')); }
    catch (e) { setErr(e.message); }
  }
  useEffect(() => { load(); }, []);

  function on(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function submit(e) {
    e.preventDefault();
    setErr('');
    try {
      const payload = { ...form,
        m3_producidos: +form.m3_producidos,
        meta_m3: +form.meta_m3,
        horas_operacion: +form.horas_operacion,
        horas_detencion: +form.horas_detencion,
        combustible_lt: +form.combustible_lt };
      if (editingId) await api.put(`/produccion/${editingId}`, payload);
      else           await api.post('/produccion', payload);
      setForm(empty); setEditingId(null); load();
    } catch (e) { setErr(e.message); }
  }

  function editar(r) {
    setEditingId(r.id);
    setForm({ ...empty, ...r });
  }

  async function eliminar(id) {
    if (!confirm('¿Eliminar este registro?')) return;
    await api.del(`/produccion/${id}`); load();
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Producción diaria</h1>

      <form onSubmit={submit} className="card">
        <div className="card-header">
          <h2 className="font-semibold">{editingId ? 'Editando registro' : 'Nuevo registro'}</h2>
          {editingId && (
            <button type="button" className="text-xs text-industrial-500 hover:text-industrial-800"
              onClick={() => { setEditingId(null); setForm(empty); }}>Cancelar edición</button>
          )}
        </div>
        <div className="card-body grid grid-cols-1 md:grid-cols-4 gap-4">
          <div><label className="label">Fecha</label>
            <input type="date" className="input" value={form.fecha} onChange={e => on('fecha', e.target.value)} /></div>
          <div><label className="label">Turno</label>
            <select className="select" value={form.turno} onChange={e => on('turno', e.target.value)}>
              <option>Día</option><option>Noche</option>
              <option>A</option><option>B</option><option>C</option>
            </select></div>
          <div className="md:col-span-2"><label className="label">Jefe de turno</label>
            <input className="input" value={form.jefe_turno} onChange={e => on('jefe_turno', e.target.value)} /></div>
          <div><label className="label">m³ producidos</label>
            <input type="number" step="0.1" className="input" value={form.m3_producidos} onChange={e => on('m3_producidos', e.target.value)} /></div>
          <div><label className="label">Meta m³</label>
            <input type="number" step="0.1" className="input" value={form.meta_m3} onChange={e => on('meta_m3', e.target.value)} /></div>
          <div><label className="label">Horas operación</label>
            <input type="number" step="0.1" className="input" value={form.horas_operacion} onChange={e => on('horas_operacion', e.target.value)} /></div>
          <div><label className="label">Horas detención</label>
            <input type="number" step="0.1" className="input" value={form.horas_detencion} onChange={e => on('horas_detencion', e.target.value)} /></div>
          <div><label className="label">Combustible (lt)</label>
            <input type="number" step="1" className="input" value={form.combustible_lt} onChange={e => on('combustible_lt', e.target.value)} /></div>
          <div className="md:col-span-3"><label className="label">Observaciones</label>
            <input className="input" value={form.observaciones} onChange={e => on('observaciones', e.target.value)} /></div>
          <div className="md:col-span-4 flex justify-end gap-2">
            {err && <div className="text-red-600 text-sm mr-auto self-center">{err}</div>}
            <button className="btn-primary">{editingId ? 'Guardar cambios' : 'Guardar registro'}</button>
          </div>
        </div>
      </form>

      <div className="card">
        <div className="card-header"><h2 className="font-semibold">Últimos registros</h2></div>
        <div className="card-body p-0">
          <table className="table">
            <thead>
              <tr>
                <th>Fecha</th><th>Turno</th><th>Jefe</th>
                <th className="text-right">m³</th><th className="text-right">Meta</th><th className="text-right">% cumpl</th>
                <th className="text-right">H op</th><th className="text-right">H det</th>
                <th className="text-right">Comb</th><th>Obs</th><th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map(r => {
                const pc = r.meta_m3 > 0 ? Math.round((r.m3_producidos / r.meta_m3) * 100) : 0;
                const cls = pc >= 95 ? 'text-emerald-600' : pc >= 75 ? 'text-amber-600' : 'text-red-600';
                return (
                  <tr key={r.id}>
                    <td>{r.fecha}</td>
                    <td>{r.turno}</td>
                    <td>{r.jefe_turno}</td>
                    <td className="text-right">{r.m3_producidos}</td>
                    <td className="text-right">{r.meta_m3}</td>
                    <td className={`text-right font-semibold ${cls}`}>{pc}%</td>
                    <td className="text-right">{r.horas_operacion}</td>
                    <td className="text-right">{r.horas_detencion}</td>
                    <td className="text-right">{r.combustible_lt}</td>
                    <td className="text-industrial-500 max-w-xs truncate" title={r.observaciones}>{r.observaciones}</td>
                    <td className="text-right whitespace-nowrap">
                      <button className="text-steel-600 hover:underline text-xs mr-3" onClick={() => editar(r)}>Editar</button>
                      <button className="text-red-600 hover:underline text-xs" onClick={() => eliminar(r.id)}>Eliminar</button>
                    </td>
                  </tr>
                );
              })}
              {rows.length === 0 && <tr><td colSpan="11" className="text-center text-industrial-500 py-6">Sin registros</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
