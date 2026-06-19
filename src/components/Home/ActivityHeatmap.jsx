import { useMemo } from 'react';
import './ActivityHeatmap.css';

const COLORS = ['#ece9e1', '#cfe6d8', '#9ccfb0', '#5fa97f', '#2f7d5b'];
const WEEKS = 18;
const DAYS_IN_WEEK = 7;

function getLevel(count) {
  if (count === 0) return 0;
  if (count <= 1) return 1;
  if (count <= 3) return 2;
  if (count <= 5) return 3;
  return 4;
}

function formatDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function ActivityHeatmap({ studySessions = [] }) {
  const { grid, totalDays } = useMemo(() => {
    // Count sessions per date
    const counts = {};
    studySessions.forEach((session) => {
      const key =
        typeof session === 'string'
          ? session.slice(0, 10)
          : session.date
            ? session.date.slice(0, 10)
            : '';
      if (key) {
        counts[key] = (counts[key] || 0) + 1;
      }
    });

    const totalDays = Object.keys(counts).length;

    // Build grid: 18 weeks ending at today
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const endDay = today.getDay(); // 0=Sun
    const totalDaysInGrid = WEEKS * DAYS_IN_WEEK;
    const startDate = new Date(today);
    startDate.setDate(today.getDate() - totalDaysInGrid + (DAYS_IN_WEEK - endDay));

    const weeks = [];
    const current = new Date(startDate);

    for (let w = 0; w < WEEKS; w++) {
      const week = [];
      for (let d = 0; d < DAYS_IN_WEEK; d++) {
        const key = formatDateKey(current);
        const count = counts[key] || 0;
        const isFuture = current > today;
        week.push({
          date: key,
          count,
          level: isFuture ? -1 : getLevel(count),
        });
        current.setDate(current.getDate() + 1);
      }
      weeks.push(week);
    }

    return { grid: weeks, totalDays };
  }, [studySessions]);

  return (
    <div className="heatmap-card">
      <div className="heatmap-header">
        <h3 className="heatmap-title">Atividade</h3>
        <span className="heatmap-total">{totalDays} dias estudados</span>
      </div>
      <div className="heatmap-scroll">
        <div className="heatmap-grid">
          {grid.map((week, wi) => (
            <div className="heatmap-week" key={wi}>
              {week.map((cell, di) => (
                <div
                  className="heatmap-cell"
                  key={`${wi}-${di}`}
                  title={cell.level >= 0 ? `${cell.date}: ${cell.count} sessão(ões)` : ''}
                  style={{
                    backgroundColor:
                      cell.level < 0 ? 'transparent' : COLORS[cell.level],
                    visibility: cell.level < 0 ? 'hidden' : 'visible',
                  }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="heatmap-legend">
        <span className="heatmap-legend-label">menos</span>
        {COLORS.map((color, i) => (
          <div
            className="heatmap-legend-cell"
            key={i}
            style={{ backgroundColor: color }}
          />
        ))}
        <span className="heatmap-legend-label">mais</span>
      </div>
    </div>
  );
}
