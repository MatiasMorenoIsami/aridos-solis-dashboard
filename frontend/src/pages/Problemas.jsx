import { useEffect, useState } from 'react';
import { api } from '../api';
import StatusBadge from '../components/StatusBadge.jsx';

const hoy = () => new Date().toISOString().slice(0, 10);
const ahora = () => new Date().toTimeString().slice(0, 5);
const areas = ['Chancado', 'Cono', 'Harnero', 'Correas', 'Carguío', 'Patio', 'Stock', 'Eléctrico', 'Otro'];
const estados = ['Abierto', 'En proceso', 'Cerrado'];

const empty = {
  fecha: hoy(), hora: ahora(), area: 'Chancado',
  equipo_id: '', problema: '', accion: '', responsable: '', estado: 'Abierto'
};

export default function Problemas() {
  const [rows, setRows] = useState([]);
  const [equipos, setEquipos] = useState([]);
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [filtroFecha, setFiltroFecha] = useState(hoy());
  const [err, setErr] = useState('');

  async function load() {
    try {
      setRows(await api.get(`/problemas?fecha=${filtroFecha}`));
      if (equipos.length === 0) setEquipos(await api.get('/equipos'));
    } catch (e) { setErr(e.message); }
  }
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [filtroFecha]);

  function on(k, v) { setForm(f => ({ ...f, [k]: v })); }

  async function submit(e) {
    e.preventDefault(); setErr('');
    try {
      const payload = { ...form, equipo_id: form.equipo_id ? +form.equipo_id : null };
      if (editing) await api.put(`/problemas/${editing}`, payload);
      else         await api.post('/problemas', payload);
      setForm({ ...empty, fecha: filtroFecha }); setEditing(null); load();
    } catch (e) { setErr(e.message); }
  }
  function editar(r) { setEditing(r.id); setForm({ ...empty, ...r, equipo_id: r.equipo_id || '' }); }
  async function eliminar(id) {
    if (!confirm('¿Eliminar registro?')) return;
    await api.del(`/problemas/${id}`); load();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Bitácora de problemas</h1>
        <div>
          <label className="label inline-block mr-2">Filtrar fecha</label>
          <input type="date" className="input inline-block w-auto" value={filtroFecha} onChange={e => setFiltroFecha(e.target.value)} />
        </div>
      </div>

      <form onSubmit={submit} className="card">
        <div className="card-header">
          <h2 className="font-semibold">{editing ? 'Editar problema' : 'Registrar problema'}</h2>
          {editing && <button type="button" className="text-xs text-industrial-500" onClick={() => { setEditing(null); setForm(empty); }}>Cancelar</button>}
        </div>
        <div className="card-body grid grid-cols-1 md:grid-cols-6 gap-4">
          <div><label className="label">Fecha</label><input type="date" className="input" value={form.fecha} onChange={e => on('fecha', e.target.value)} /></div>
          <div><label className="label">Hora</label><input type="time" className="input" value={form.hora} onChange={e => on('hora', e.target.value)} /></div>
          <div><label className="label">Área</label>
            <select className="select" value={form.area} onChange={e => on('area', e.target.value)}>
              {areas.map(a => <option key={a}>{a}</option>)}
            </select></div>
          <div className="md:col-span-2"><label className="label">Equipo (opcional)</label>
            <select className="select" value={form.equipo_id} onChange={e => on('equipo_id', e.target.value)}>
              <option value="">—</option>
              {equipos.map(e => <option key={e.id} value={e.id}>{e.nombre}</option>)}
            </select></div>
          <div><label className="label">Estado</label>
            <select className="select" value={form.estado} onChange={e => on('estado', e.target.value)}>
              {estados.map(s => <option key={s}>{s}</option>)}
            </select></div>
          <div className="md:col-span-3"><label className="label">Problema</label>
            <input className="input" value={form.problema} onChange={e => on('problema', e.target.value)} /></div>
          <div className="md:col-span-3"><label className="label">Acción tomada</label>
            <input className="input" value={form.accion} onChange={e => on('accion', e.target.value)} /></div>
          <div className="md:col-span-3"><label className="label">Responsable</label>
            <input className="input" value={form.responsable} onChange={e => on('responsable', e.target.value)} /></div>
          <div className="md:col-span-6 flex justify-end gap-2">
            {err && <div className="text-red-600 text-sm mr-auto self-center">{err}</div>}
            <button className="btn-primary">{editing ? 'Guardar' : 'Registrar'}</button>
          </div>
        </div>
      </form>

      <div className="card">
        <div className="card-header"><h2 className="font-semibold">Registros del día seleccionado</h2></div>
        <div className="card-body p-0">
          <table className="table">
            <thead><tr>
              <th>Hora</th><th>Área</th><th>Equipo</th><th>Problema</th>
              <th>Acción</th><th>Responsable</th><th>Estado</th><th></th>
            </tr></thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.id}>
                  <td className="whitespace-nowrap">{r.hora}</td>
                  <td>{r.area}</td>
                  <td>{r.equipo_nombre || '—'}</td>
                  <td>{r.problema}</td>
                  <td className="text-industrial-600">{r.accion}</td>
                  <td>{r.responsable}</td>
                  <td><StatusBadge value={r.estado} /></td>
                  <td className="text-right whitespace-nowrap">
                    <button className="text-steel-600 hover:underline text-xs mr-3" onClick={() => editar(r)}>Editar</button>
                    <button className="text-red-600 hover:underline text-xs" onClick={() => eliminar(r.id)}>Eliminar</button>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && <tr><td colSpan="8" className="text-center text-industrial-500 py-6">Sin problemas registrados este día 🎉</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
