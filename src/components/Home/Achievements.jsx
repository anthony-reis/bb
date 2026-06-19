import './Achievements.css';

export default function Achievements({ achievements = [] }) {
  return (
    <div className="achievements-card">
      <h3 className="achievements-title">Conquistas</h3>
      <div className="achievements-grid">
        {achievements.map((a) => (
          <div
            className={`achievement-item ${a.unlocked ? 'unlocked' : 'locked'}`}
            key={a.id || a.title}
          >
            <div className="achievement-icon-badge">
              {a.icon || '🏆'}
            </div>
            <div className="achievement-text">
              <span className="achievement-name">{a.title}</span>
              <span className="achievement-desc">{a.description}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
