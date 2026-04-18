import { useEffect, useState } from 'react';
import { api } from '../api';
import StatusBadge from '../components/StatusBadge.jsx';

const estados = ['Operativo', 'Observación', 'Detenido'];
const tipos = ['chancador', 'cono', 'harnero', 'correa', 'cargador', 'excavadora'];
const emptyForm = {
  nombre: '', tipo: 'chancador', modelo: '',
  estado: 'Operativo', horas_uso: 0,
  ultima_mantencion: '', proxima_mantencion: '', observacion: ''
};

export default function Equipos() {
  const [rows, setRows] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [err, setErr] = useState('');

  async function load() {
    try { setRows(await api.get('/equipos')); }
    catch (e) { setErr(e.message); }
  }
  useEffect(() => { load(); }, []);

  async function cambiarEstado(eq, estado) {
    try { await api.patch(`/equipos/${eq.id}/estado`, { estado }); load(); }
    catch (e) { setErr(e.message); }
  }

  function nuevo() {
    setEditing(null); setForm(emptyForm); setShowForm(true);
  }
  function editar(r) {
    setEditing(r.id);
    setForm({ ...emptyForm, ...r, ultima_mantencion: r.ultima_mantencion || '', proxima_mantencion: r.proxima_mantencion || '' });
    setShowForm(true);
  }

  async function submit(e) {
    e.preventDefault(); setErr('');
    try {
      const payload = { ...form, horas_uso: +form.horas_uso };
      if (editing) await api.put(`/equipos/${editing}`, payload);
      else         await api.post('/equipos', payload);
      setShowForm(false); load();
    } catch (e) { setErr(e.message); }
  }

  async function eliminar(id) {
    if (!confirm('¿Eliminar equipo?')) return;
    await api.del(`/equipos/${id}`); load();
  }

  function on(k, v) { setForm(f => ({ ...f, [k]: v })); }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Equipos</h1>
        <button className="btn-primary" onClick={nuevo}>+ Nuevo equipo</button>
      </div>

      {showForm && (
        <form onSubmit={submit} className="card">
          <div className="card-header">
            <h2 className="font-semibold">{editing ? 'Editar equipo' : 'Nuevo equipo'}</h2>
            <button type="button" className="text-xs text-industrial-500" onClick={() => setShowForm(false)}>Cerrar</button>
          </div>
          <div className="card-body grid grid-cols-1 md:grid-cols-3 gap-4">
            <div><label className="label">Nombre</label>
              <input className="input" value={form.nombre} onChange={e => on('nombre', e.target.value)} /></div>
            <div><label className="label">Tipo</label>
              <select className="select" value={form.tipo} onChange={e => on('tipo', e.target.value)}>
                {tipos.map(t => <option key={t}>{t}</option>)}
              </select></div>
            <div><label className="label">Modelo</label>
              <input className="input" value={form.modelo} onChange={e => on('modelo', e.target.value)} /></div>
            <div><label className="label">Estado</label>
              <select className="select" value={form.estado} onChange={e => on('estado', e.target.value)}>
                {estados.map(s => <option key={s}>{s}</option>)}
              </select></div>
            <div><label className="label">Horas de uso</label>
              <input type="number" className="input" value={form.horas_uso} onChange={e => on('horas_uso', e.target.value)} /></div>
            <div><label className="label">Última mantención</label>
              <input type="date" className="input" value={form.ultima_mantencion || ''} onChange={e => on('ultima_mantencion', e.target.value)} /></div>
            <div><label className="label">Próxima mantención</label>
              <input type="date" className="input" value={form.proxima_mantencion || ''} onChange={e => on('proxima_mantencion', e.target.value)} /></div>
            <div className="md:col-span-3"><label className="label">Observación</label>
              <input className="input" value={form.observacion || ''} onChange={e => on('observacion', e.target.value)} /></div>
            <div className="md:col-span-3 flex justify-end gap-2">
              {err && <div className="text-red-600 text-sm mr-auto self-center">{err}</div>}
              <button className="btn-primary">{editing ? 'Guardar' : 'Crear'}</button>
            </div>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {rows.map(r => {
          const hoy = new Date().toISOString().slice(0, 10);
          const vencida = r.proxima_mantencion && r.proxima_mantencion < hoy;
          const proxima = r.proxima_mantencion && r.proxima_mantencion >= hoy
            && ((new Date(r.proxima_mantencion) - new Date(hoy)) / 86400000) <= 7;
          return (
            <div key={r.id} className="card">
              <div className="card-body">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-xs uppercase text-industrial-500">{r.tipo}</div>
                    <div className="font-bold text-industrial-900">{r.nombre}</div>
                    {r.modelo && <div className="text-xs text-industrial-500">{r.modelo}</div>}
                  </div>
                  <StatusBadge value={r.estado} />
                </div>

                <div className="mt-4 text-sm space-y-1">
                  <div className="flex justify-between"><span className="text-industrial-500">Horas de uso</span><span className="font-medium">{r.horas_uso} h</span></div>
                  <div className="flex justify-between"><span className="text-industrial-500">Última mant.</span><span>{r.ultima_mantencion || '—'}</span></div>
                  <div className="flex justify-between">
                    <span className="text-industrial-500">Próxima mant.</span>
                    <span className={vencida ? 'text-red-600 font-semibold' : proxima ? 'text-amber-600 font-semibold' : ''}>
                      {r.proxima_mantencion || '—'}{vencida ? ' (VENCIDA)' : proxima ? ' (próxima)' : ''}
                    </span>
                  </div>
                </div>

                {r.observacion && <div className="mt-3 text-xs text-industrial-600 bg-industrial-50 p-2 rounded">{r.observacion}</div>}

                <div className="mt-4 flex gap-1">
                  {estados.map(s => (
                    <button key={s}
                      onClick={() => cambiarEstado(r, s)}
                      className={`flex-1 text-xs py-1 rounded border ${
                        r.estado === s
                          ? s === 'Operativo' ? 'bg-emerald-600 text-white border-emerald-600'
                            : s === 'Observación' ? 'bg-amber-500 text-white border-amber-500'
                            : 'bg-red-600 text-white border-red-600'
                          : 'bg-white border-industrial-200 text-industrial-600 hover:bg-industrial-50'
                      }`}>
                      {s}
                    </button>
                  ))}
                </div>
                <div className="mt-3 flex justify-end gap-3 text-xs">
                  <button className="text-steel-600 hover:underline" onClick={() => editar(r)}>Editar</button>
                  <button className="text-red-600 hover:underline" onClick={() => eliminar(r.id)}>Eliminar</button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
