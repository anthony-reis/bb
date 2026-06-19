import './StatsCards.css';

export default function StatsCards({
  streak = 0,
  streakRecord = 0,
  level = 1,
  xpCurrent = 0,
  xpToNext = 100,
  questionsDone = 0,
  questionsGoal = 30,
  minutesDone = 0,
  minutesGoal = 60,
}) {
  const xpPercent = xpToNext > 0 ? Math.min((xpCurrent / xpToNext) * 100, 100) : 0;
  const questionsPercent = questionsGoal > 0 ? Math.min((questionsDone / questionsGoal) * 100, 100) : 0;
  const minutesPercent = minutesGoal > 0 ? Math.min((minutesDone / minutesGoal) * 100, 100) : 0;
  const xpRemaining = Math.max(xpToNext - xpCurrent, 0);

  return (
    <div className="stats-grid">
      {/* Sequência */}
      <div className="stat-card">
        <div className="stat-card-header">
          <svg className="stat-icon streak-flame" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 23c-4.97 0-8-3.03-8-7.5 0-3.82 2.77-7.62 5.35-10.19A1 1 0 0 1 11 6.13c.18 1.94.97 3.73 2.21 5.13A7.5 7.5 0 0 1 14 8a1 1 0 0 1 1.74-.5C17.66 10.12 20 13.48 20 15.5c0 4.47-3.03 7.5-8 7.5z" />
          </svg>
          <span className="stat-card-label">Sequência</span>
        </div>
        <div>
          <span className="stat-card-value">{streak}</span>
          <span className="stat-card-unit">dias seguidos</span>
        </div>
        <div className="streak-record">
          <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
            <path d="M8 1a.75.75 0 0 1 .75.75v5.69l2.28-2.28a.75.75 0 1 1 1.06 1.06l-3.5 3.5a.75.75 0 0 1-1.06 0l-3.5-3.5a.75.75 0 0 1 1.06-1.06l2.16 2.16V1.75A.75.75 0 0 1 8 1zM2.75 9.5a.75.75 0 0 1 .75.75v2c0 .414.336.75.75.75h7.5a.75.75 0 0 0 .75-.75v-2a.75.75 0 0 1 1.5 0v2A2.25 2.25 0 0 1 11.75 14.5h-7.5A2.25 2.25 0 0 1 2 12.25v-2a.75.75 0 0 1 .75-.75z" />
          </svg>
          Recorde: {streakRecord} dias
        </div>
      </div>

      {/* Nível */}
      <div className="stat-card">
        <div className="stat-card-header">
          <span className="stat-card-label">Nível</span>
        </div>
        <div>
          <span className="stat-card-value green">{level}</span>
        </div>
        <span className="stat-card-sub">Faltam {xpRemaining} XP para o nível {level + 1}</span>
        <div className="stat-progress-bar">
          <div className="stat-progress-fill" style={{ width: `${xpPercent}%` }} />
        </div>
      </div>

      {/* Questões hoje */}
      <div className="stat-card">
        <div className="stat-card-header">
          <span className="stat-card-label">Questões hoje</span>
        </div>
        <div className="stat-progress-label">
          <div>
            <span className="stat-card-value">{questionsDone}</span>
            <span className="stat-card-unit">/ {questionsGoal}</span>
          </div>
        </div>
        <div className="stat-progress-bar">
          <div className="stat-progress-fill" style={{ width: `${questionsPercent}%` }} />
        </div>
      </div>

      {/* Tempo hoje */}
      <div className="stat-card">
        <div className="stat-card-header">
          <span className="stat-card-label">Tempo hoje</span>
        </div>
        <div className="stat-progress-label">
          <div>
            <span className="stat-card-value">{minutesDone}</span>
            <span className="stat-card-unit">/ {minutesGoal} min</span>
          </div>
        </div>
        <div className="stat-progress-bar">
          <div className="stat-progress-fill" style={{ width: `${minutesPercent}%` }} />
        </div>
      </div>
    </div>
  );
}
