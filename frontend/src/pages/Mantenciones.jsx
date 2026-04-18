import { useEffect, useState } from 'react';
import { api } from '../api';
import StatusBadge from '../components/StatusBadge.jsx';

const tipos = ['Preventiva', 'Correctiva'];
const prioridades = ['Alta', 'Media', 'Baja'];
const estados = ['Pendiente', 'En curso', 'Completada', 'Vencida'];

const hoy = () => new Date().toISOString().slice(0, 10);

const empty = {
  equipo_id: '', tipo: 'Preventiva', prioridad: 'Media',
  fecha_prog: hoy(), fecha_real: '',
  responsable: '', descripcion: '', estado: 'Pendiente'
};

export default function Mantenciones() {
  const [rows, setRows] = useState([]);
  const [equipos, setEquipos] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [filtro, setFiltro] = useState('');
  const [err, setErr] = useState('');

  async function load() {
    try {
      const q = filtro ? `?estado=${filtro}` : '';
      setRows(await api.get(`/mantenciones${q}`));
      if (equipos.length === 0) setEquipos(await api.get('/equipos'));
    } catch (e) { setErr(e.message); }
  }
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [filtro]);

  function on(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function submit(e) {
    e.preventDefault(); setErr('');
    try {
      const payload = { ...form, equipo_id: +form.equipo_id, fecha_real: form.fecha_real || null };
      if (editing) await api.put(`/mantenciones/${editing}`, payload);
      else         await api.post('/mantenciones', payload);
      setForm(empty); setEditing(null); load();
    } catch (e) { setErr(e.message); }
  }
  function editar(r) { setEditing(r.id); setForm({ ...empty, ...r, fecha_real: r.fecha_real || '' }); }
  async function eliminar(id) {
    if (!confirm('¿Eliminar mantención?')) return;
    await api.del(`/mantenciones/${id}`); load();
  }
  async function completar(r) {
    await api.put(`/mantenciones/${r.id}`, { ...r, estado: 'Completada', fecha_real: r.fecha_real || hoy() });
    load();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Mantenciones</h1>
        <div>
          <label className="label inline-block mr-2">Filtrar estado</label>
          <select className="select inline-block w-auto" value={filtro} onChange={e => setFiltro(e.target.value)}>
            <option value="">Todos</option>
            {estados.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>

      <form onSubmit={submit} className="card">
        <div className="card-header">
          <h2 className="font-semibold">{editing ? 'Editar mantención' : 'Programar mantención'}</h2>
          {editing && <button type="button" className="text-xs text-industrial-500" onClick={() => { setEditing(null); setForm(empty); }}>Cancelar</button>}
        </div>
        <div className="card-body grid grid-cols-1 md:grid-cols-4 gap-4">
          <div><label className="label">Equipo</label>
            <select className="select" value={form.equipo_id} onChange={e => on('equipo_id', e.target.value)}>
              <option value="">— Seleccionar —</option>
              {equipos.map(e => <option key={e.id} value={e.id}>{e.nombre}</option>)}
            </select></div>
          <div><label className="label">Tipo</label>
            <select className="select" value={form.tipo} onChange={e => on('tipo', e.target.value)}>
              {tipos.map(t => <option key={t}>{t}</option>)}
            </select></div>
          <div><label className="label">Prioridad</label>
            <select className="select" value={form.prioridad} onChange={e => on('prioridad', e.target.value)}>
              {prioridades.map(p => <option key={p}>{p}</option>)}
            </select></div>
          <div><label className="label">Estado</label>
            <select className="select" value={form.estado} onChange={e => on('estado', e.target.value)}>
              {estados.map(s => <option key={s}>{s}</option>)}
            </select></div>
          <div><label className="label">Fecha programada</label>
            <input type="date" className="input" value={form.fecha_prog} onChange={e => on('fecha_prog', e.target.value)} /></div>
          <div><label className="label">Fecha ejecución (real)</label>
            <input type="date" className="input" value={form.fecha_real || ''} onChange={e => on('fecha_real', e.target.value)} /></div>
          <div className="md:col-span-2"><label className="label">Responsable</label>
            <input className="input" value={form.responsable} onChange={e => on('responsable', e.target.value)} /></div>
          <div className="md:col-span-4"><label className="label">Descripción / Trabajo a realizar</label>
            <input className="input" value={form.descripcion} onChange={e => on('descripcion', e.target.value)} /></div>
          <div className="md:col-span-4 flex justify-end gap-2">
            {err && <div className="text-red-600 text-sm mr-auto self-center">{err}</div>}
            <button className="btn-primary">{editing ? 'Guardar' : 'Programar'}</button>
          </div>
        </div>
      </form>

      <div className="card">
        <div className="card-header"><h2 className="font-semibold">Listado</h2></div>
        <div className="card-body p-0">
          <table className="table">
            <thead><tr>
              <th>Equipo</th><th>Tipo</th><th>Prioridad</th>
              <th>Programada</th><th>Ejecutada</th>
              <th>Responsable</th><th>Descripción</th><th>Estado</th><th></th>
            </tr></thead>
            <tbody>
              {rows.map(r => {
                const vencida = r.estado === 'Vencida';
                const proxima = r.estado === 'Pendiente'
                  && ((new Date(r.fecha_prog) - new Date(hoy())) / 86400000) <= 7;
                return (
                  <tr key={r.id} className={vencida ? 'bg-red-50' : proxima ? 'bg-amber-50' : ''}>
                    <td className="font-medium">{r.equipo_nombre}</td>
                    <td>{r.tipo}</td>
                    <td><StatusBadge value={r.prioridad} /></td>
                    <td className={vencida ? 'text-red-700 font-semibold' : ''}>{r.fecha_prog}</td>
                    <td>{r.fecha_real || '—'}</td>
                    <td>{r.responsable}</td>
                    <td className="max-w-xs">{r.descripcion}</td>
                    <td><StatusBadge value={r.estado} /></td>
                    <td className="text-right whitespace-nowrap">
                      {r.estado !== 'Completada' && (
                        <button className="text-emerald-600 hover:underline text-xs mr-3" onClick={() => completar(r)}>Completar</button>
                      )}
                      <button className="text-steel-600 hover:underline text-xs mr-3" onClick={() => editar(r)}>Editar</button>
                      <button className="text-red-600 hover:underline text-xs" onClick={() => eliminar(r.id)}>Eliminar</button>
                    </td>
                  </tr>
                );
              })}
              {rows.length === 0 && <tr><td colSpan="9" className="text-center text-industrial-500 py-6">Sin mantenciones</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
