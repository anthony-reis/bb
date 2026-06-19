import { useMemo } from 'react';
import './EvolutionChart.css';

const SVG_W = 320;
const SVG_H = 120;
const PAD_X = 20;
const PAD_TOP = 10;
const PAD_BOTTOM = 22;

export default function EvolutionChart({ weeklyAccuracy = [] }) {
  const { points, areaPath, linePath, currentAvg, delta, labels } = useMemo(() => {
    if (weeklyAccuracy.length === 0) {
      return { points: [], areaPath: '', linePath: '', currentAvg: 0, delta: 0, labels: [] };
    }

    const data = weeklyAccuracy.slice(-8); // last 8 weeks max
    const n = data.length;
    const chartW = SVG_W - PAD_X * 2;
    const chartH = SVG_H - PAD_TOP - PAD_BOTTOM;

    const maxVal = 100;
    const minVal = 0;

    const pts = data.map((val, i) => ({
      x: PAD_X + (n > 1 ? (i / (n - 1)) * chartW : chartW / 2),
      y: PAD_TOP + chartH - ((val - minVal) / (maxVal - minVal)) * chartH,
      val,
    }));

    const lineSegs = pts.map((p) => `${p.x},${p.y}`).join(' L');
    const linePath = `M${lineSegs}`;

    const areaPath = `M${pts[0].x},${PAD_TOP + chartH} L${lineSegs} L${pts[n - 1].x},${PAD_TOP + chartH} Z`;

    const currentAvg = data[data.length - 1];
    const prevAvg = data.length >= 2 ? data[data.length - 2] : data[0];
    const delta = currentAvg - prevAvg;

    const labels = data.map((_, i) => `S${i + 1}`);

    return { points: pts, areaPath, linePath, currentAvg, delta, labels };
  }, [weeklyAccuracy]);

  const deltaStr = delta >= 0 ? `+${delta} p.p.` : `${delta} p.p.`;

  return (
    <div className="evolution-card">
      <div className="evolution-header">
        <h3 className="evolution-title">Evolução do acerto</h3>
        {weeklyAccuracy.length >= 2 && (
          <span className={`evolution-delta${delta < 0 ? ' negative' : ''}`}>
            {deltaStr}
          </span>
        )}
      </div>
      <div className="evolution-big-number">{currentAvg}%</div>
      {points.length > 0 && (
        <div className="evolution-chart-wrap">
          <svg viewBox={`0 0 ${SVG_W} ${SVG_H}`} preserveAspectRatio="xMidYMid meet">
            <defs>
              <linearGradient id="evoGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2f7d5b" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#2f7d5b" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            <path d={areaPath} fill="url(#evoGrad)" className="evolution-gradient-area" />
            <path d={linePath} className="evolution-line" />
            {points.map((p, i) => (
              <g key={i}>
                <circle
                  className="evolution-dot"
                  cx={p.x}
                  cy={p.y}
                  r={4}
                />
                <text
                  className="evolution-label"
                  x={p.x}
                  y={SVG_H - 4}
                >
                  {labels[i]}
                </text>
              </g>
            ))}
          </svg>
        </div>
      )}
    </div>
  );
}
