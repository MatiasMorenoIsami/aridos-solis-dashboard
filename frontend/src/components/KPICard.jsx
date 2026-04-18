export default function KPICard({ label, value, unit, accent = 'steel', sub }) {
  const colors = {
    steel:  'border-steel-500 text-steel-700',
    green:  'border-emerald-500 text-emerald-700',
    yellow: 'border-amber-500 text-amber-700',
    red:    'border-red-500 text-red-700',
    gray:   'border-industrial-400 text-industrial-700',
  };
  return (
    <div className={`card border-l-4 ${colors[accent]}`}>
      <div className="card-body">
        <div className="text-xs uppercase tracking-wide text-industrial-500 font-semibold">{label}</div>
        <div className="mt-2 flex items-baseline gap-1">
          <div className="text-3xl font-bold text-industrial-900">{value}</div>
          {unit && <div className="text-sm text-industrial-500">{unit}</div>}
        </div>
        {sub && <div className="text-xs text-industrial-500 mt-1">{sub}</div>}
      </div>
    </div>
  );
}
