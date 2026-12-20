import type { RatingPoint } from '@/types';

export function RatingChart({ points }: { points: RatingPoint[] }) {
  const vals = points.map((p) => p.ovr);
  const mn = Math.min(...vals), mx = Math.max(...vals);
  const xy = points.map((p, i) => [20 + i * (260 / Math.max(1, points.length - 1)), 80 - ((p.ovr - mn) / (mx - mn || 1)) * 55] as const);
  return (
    <svg viewBox="0 0 300 120" className="w-full" role="img" aria-label="OVR history">
      <polyline points={xy.map(([x, y]) => `${x},${y}`).join(' ')} fill="none" stroke="#19d3e6" strokeWidth="3" />
      {xy.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="3.5" fill="#19d3e6" />
          <text x={x} y={y - 9} textAnchor="middle" fontSize="11" fill="#eaf3ff">{points[i].ovr}</text>
          <text x={x} y="112" textAnchor="middle" fontSize="9" fill="#8fa6c8">{points[i].period}</text>
        </g>
      ))}
    </svg>
  );
}
