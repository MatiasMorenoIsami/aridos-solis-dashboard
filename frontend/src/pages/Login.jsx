import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export default function Login() {
  const { user, login } = useAuth();
  const nav = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function submit(e) {
    e.preventDefault();
    setErr(''); setLoading(true);
    try {
      await login(username, password);
      nav('/');
    } catch (x) {
      setErr(x.message);
    } finally { setLoading(false); }
  }

  function quick(u, p) { setUsername(u); setPassword(p); }

  return (
    <div className="min-h-screen bg-industrial-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="text-white text-3xl font-bold tracking-tight">ÁRIDOS SOLÍS</div>
          <div className="text-industrial-400 text-xs uppercase tracking-widest mt-1">
            Dashboard operacional — acceso interno
          </div>
        </div>

        <form onSubmit={submit} className="card p-6 space-y-4">
          <div>
            <label className="label">Usuario</label>
            <input className="input" value={username} onChange={e => setUsername(e.target.value)} autoFocus />
          </div>
          <div>
            <label className="label">Contraseña</label>
            <input type="password" className="input" value={password} onChange={e => setPassword(e.target.value)} />
          </div>
          {err && <div className="text-red-600 text-sm">{err}</div>}
          <button className="btn-primary w-full" disabled={loading}>
            {loading ? 'Ingresando…' : 'Ingresar'}
          </button>

          <div className="pt-4 border-t border-industrial-200">
            <div className="text-xs text-industrial-500 mb-2">Accesos de prueba:</div>
            <div className="grid grid-cols-3 gap-2">
              <button type="button" className="btn-secondary text-xs" onClick={() => quick('admin', 'admin123')}>Admin</button>
              <button type="button" className="btn-secondary text-xs" onClick={() => quick('operador', 'oper123')}>Operaciones</button>
              <button type="button" className="btn-secondary text-xs" onClick={() => quick('mantencion', 'mant123')}>Mantención</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
