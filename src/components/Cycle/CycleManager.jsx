import { useState } from 'react';

export default function CycleManager({ disciplines, cycleEntries, onToggle, onUpdateHours }) {
  const [editingHours, setEditingHours] = useState({});

  const entryByDisc = Object.fromEntries(cycleEntries.map(e => [e.discipline_id, e]));

  // Active entries sorted by cycle_order, then inactive ones
  const sorted = [...disciplines].sort((a, b) => {
    const ea = entryByDisc[a.id];
    const eb = entryByDisc[b.id];
    const aActive = ea?.active !== false;
    const bActive = eb?.active !== false;
    if (aActive && !bActive) return -1;
    if (!aActive && bActive) return 1;
    if (aActive && bActive) return (ea?.cycle_order ?? 0) - (eb?.cycle_order ?? 0);
    return (a.sort_order ?? 0) - (b.sort_order ?? 0);
  });

  const activeEntries = cycleEntries.filter(e => e.active !== false).sort((a, b) => a.cycle_order - b.cycle_order);

  function handleHoursBlur(disciplineId, value) {
    const parsed = parseFloat(value);
    if (!isNaN(parsed) && parsed > 0) onUpdateHours(disciplineId, parsed);
    setEditingHours(prev => { const n = { ...prev }; delete n[disciplineId]; return n; });
  }

  return (
    <div className="cycle-manager card">
      <div className="cycle-manager-header">
        <div>
          <h3>Disciplinas do ciclo</h3>
          <p className="cycle-manager-sub">{activeEntries.length} ativa{activeEntries.length !== 1 ? 's' : ''} · total {activeEntries.reduce((s, e) => s + (e.hours ?? 1), 0).toFixed(1)}h por ciclo</p>
        </div>
      </div>

      <ul className="cycle-manager-list">
        {sorted.map(disc => {
          const entry = entryByDisc[disc.id];
          const isActive = entry?.active !== false;
          const position = isActive
            ? activeEntries.findIndex(e => e.discipline_id === disc.id) + 1
            : null;
          const hoursVal = editingHours[disc.id] !== undefined
            ? editingHours[disc.id]
            : (entry?.hours ?? 1.0);

          return (
            <li key={disc.id} className={`cycle-manager-item${isActive ? ' is-active' : ' is-inactive'}`}>
              <div className="cycle-manager-left">
                <span className={`cycle-position${isActive ? '' : ' cycle-position--off'}`}>
                  {isActive ? position : '—'}
                </span>
                <div className="cycle-disc-info">
                  <span className="cycle-disc-name">{disc.name}</span>
                  <span className="cycle-disc-abbr">{disc.abbreviation}</span>
                </div>
              </div>

              <div className="cycle-manager-right">
                {isActive && (
                  <label className="cycle-hours-field">
                    <input
                      type="number"
                      className="cycle-hours-input"
                      min="0.5"
                      max="4"
                      step="0.5"
                      value={hoursVal}
                      onChange={e => setEditingHours(prev => ({ ...prev, [disc.id]: e.target.value }))}
                      onBlur={e => handleHoursBlur(disc.id, e.target.value)}
                    />
                    <span className="cycle-hours-unit">h</span>
                  </label>
                )}

                <button
                  className={`cycle-toggle${isActive ? ' cycle-toggle--on' : ' cycle-toggle--off'}`}
                  onClick={() => onToggle(disc.id, !isActive)}
                  title={isActive ? 'Desativar do ciclo' : 'Ativar no ciclo'}
                >
                  <span className="cycle-toggle-knob" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
