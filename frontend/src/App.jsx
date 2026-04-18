import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Produccion from './pages/Produccion.jsx';
import Equipos from './pages/Equipos.jsx';
import Problemas from './pages/Problemas.jsx';
import Mantenciones from './pages/Mantenciones.jsx';
import KPIs from './pages/KPIs.jsx';

function Private({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Private><Layout /></Private>}>
        <Route index element={<Dashboard />} />
        <Route path="produccion" element={<Produccion />} />
        <Route path="equipos" element={<Equipos />} />
        <Route path="problemas" element={<Problemas />} />
        <Route path="mantenciones" element={<Mantenciones />} />
        <Route path="kpis" element={<KPIs />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
