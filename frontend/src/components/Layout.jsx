import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth, roleLabel } from '../auth.jsx';

const items = [
  { to: '/',              label: 'Dashboard',      icon: '■' },
  { to: '/produccion',    label: 'Producción',     icon: '▲' },
  { to: '/equipos',       label: 'Equipos',        icon: '⚙' },
  { to: '/problemas',     label: 'Problemas',      icon: '!' },
  { to: '/mantenciones',  label: 'Mantenciones',   icon: '✦' },
  { to: '/kpis',          label: 'Historial / KPIs', icon: '∿' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  function salir() {
    logout();
    nav('/login');
  }

  return (
    <div className="min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-60 bg-industrial-900 text-industrial-100 flex flex-col">
        <div className="px-5 py-5 border-b border-industrial-800">
          <div className="text-lg font-bold tracking-tight">ÁRIDOS SOLÍS</div>
          <div className="text-[10px] uppercase tracking-widest text-industrial-400 mt-1">
            Dashboard operacional
          </div>
        </div>
        <nav className="flex-1 py-3">
          {items.map(i => (
            <NavLink
              key={i.to}
              to={i.to}
              end={i.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-5 py-2.5 text-sm border-l-2 ${
                  isActive
                    ? 'bg-industrial-800 border-steel-500 text-white'
                    : 'border-transparent text-industrial-300 hover:bg-industrial-800 hover:text-white'
                }`
              }
            >
              <span className="w-5 text-center opacity-70">{i.icon}</span>
              {i.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-industrial-800 px-5 py-3 text-xs">
          <div className="text-white font-medium">{user?.nombre}</div>
          <div className="text-industrial-400">{roleLabel(user?.rol)}</div>
          <button
            onClick={salir}
            className="mt-3 w-full text-left text-industrial-400 hover:text-white"
          >
            Cerrar sesión →
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col">
        <header className="bg-white border-b border-industrial-200 px-6 py-3 flex items-center justify-between">
          <div className="text-sm text-industrial-600">
            Planta de Áridos ·{' '}
            <span className="text-industrial-900 font-medium">
              {new Date().toLocaleDateString('es-CL', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}
            </span>
          </div>
          <div className="text-xs text-industrial-500">
            Sistema interno · LAN
          </div>
        </header>
        <div className="flex-1 p-6 overflow-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
