export function LineChart({ points, height = 120, color = '#22C55E' }: { points: { x: string; y: number }[]; height?: number; color?: string }) {
  if (points.length === 0) return <p className="text-muted text-sm py-6 text-center">Sem dados para exibir.</p>;
  const W = 560, H = height, pad = 28;
  const ys = points.map((p) => p.y);
  const min = Math.min(...ys), max = Math.max(...ys);
  const range = max - min || 1;
  const step = points.length > 1 ? (W - pad * 2) / (points.length - 1) : 0;
  const coords = points.map((p, i) => ({
    x: pad + i * step,
    y: H - pad - ((p.y - min) / range) * (H - pad * 2),
    label: p.x, value: p.y,
  }));
  const path = coords.map((c, i) => `${i === 0 ? 'M' : 'L'}${c.x},${c.y}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Gráfico de evolução">
      <line x1={pad} y1={H - pad} x2={W - pad} y2={H - pad} stroke="var(--line)" strokeWidth="1" />
      <path d={path} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {coords.map((c, i) => (
        <g key={i}>
          <circle cx={c.x} cy={c.y} r="4" fill={color} />
          <text x={c.x} y={c.y - 10} textAnchor="middle" fontSize="11" fill="var(--text)" fontWeight="700">{c.value}</text>
          <text x={c.x} y={H - 8} textAnchor="middle" fontSize="10" fill="var(--muted)">{c.label}</text>
        </g>
      ))}
    </svg>
  );
}

export function BarChart({ items, height = 130 }: { items: { label: string; value: number; max?: number }[]; height?: number }) {
  if (!items.length) return <p className="text-muted text-sm py-6 text-center">Sem dados para exibir.</p>;
  const max = Math.max(...items.map((i) => i.value), 1);
  return (
    <div className="space-y-2.5">
      {items.map((it) => (
        <div key={it.label} className="flex items-center gap-3 text-sm">
          <span className="w-32 flex-none text-muted truncate">{it.label}</span>
          <div className="flex-1 h-3 rounded-full bg-surface2 overflow-hidden">
            <div className="h-full rounded-full bg-accent2" style={{ width: `${(it.value / max) * 100}%` }} />
          </div>
          <span className="w-12 text-right font-bold num-cond">{it.value}</span>
        </div>
      ))}
    </div>
  );
}

export function Donut({ value, label }: { value: number; label: string }) {
  const r = 34, c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="flex items-center gap-4">
      <svg width="88" height="88" viewBox="0 0 88 88">
        <circle cx="44" cy="44" r={r} fill="none" stroke="var(--surface2)" strokeWidth="9" />
        <circle cx="44" cy="44" r={r} fill="none" stroke="var(--accent2)" strokeWidth="9" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c - (pct / 100) * c} transform="rotate(-90 44 44)" />
        <text x="44" y="49" textAnchor="middle" fontSize="17" fontWeight="800" fill="var(--text)" fontFamily="Barlow Semi Condensed, Arial">{pct}%</text>
      </svg>
      <span className="text-sm text-muted">{label}</span>
    </div>
  );
}
