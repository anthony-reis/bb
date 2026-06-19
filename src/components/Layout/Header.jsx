import { useState, useEffect } from 'react';
import { LEVEL_NAMES } from '../../lib/gamification';
import './Header.css';

/**
 * Sticky header for Trilha BB 2026.
 *
 * @param {{ streak: number, level: number, xpCur: number, xpNext: number }} props
 */
export default function Header({ streak = 0, level = 1, xpCur = 0, xpNext = 200 }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Progress ring math
  const radius = 13;
  const circumference = 2 * Math.PI * radius;
  const progress = xpNext > 0 ? Math.min(xpCur / xpNext, 1) : 0;
  const dashOffset = circumference * (1 - progress);

  const levelName = LEVEL_NAMES[level - 1] ?? `Nível ${level}`;

  return (
    <header className={`header ${scrolled ? 'header-scrolled' : ''}`}>
      <div className="header-inner">
        {/* ── Left: Logo + Title ──────────────────── */}
        <div className="header-left">
          <div className="header-logo">
            <span className="header-logo-text">BB</span>
          </div>
          <div className="header-title-group">
            <span className="header-title">Trilha BB 2026</span>
            <span className="header-subtitle">Concurso · Fase 1</span>
          </div>
        </div>

        {/* ── Right: Badges ──────────────────────── */}
        <div className="header-right">
          {/* Streak */}
          <div className="header-streak" title={`Sequência de ${streak} dia${streak !== 1 ? 's' : ''}`}>
            <span className="header-streak-flame">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 2C12 2 7.5 8 7.5 12.5C7.5 15.5 9.5 18 12 19C14.5 18 16.5 15.5 16.5 12.5C16.5 8 12 2 12 2Z"
                  fill="#e0902f"
                  opacity="0.35"
                />
                <path
                  d="M12 6C12 6 9 10 9 13C9 15.2 10.3 17 12 17.5C13.7 17 15 15.2 15 13C15 10 12 6 12 6Z"
                  fill="#e0902f"
                />
                <path
                  d="M12 10C12 10 10.5 12 10.5 13.5C10.5 14.9 11.1 15.8 12 16C12.9 15.8 13.5 14.9 13.5 13.5C13.5 12 12 10 12 10Z"
                  fill="#f5b74c"
                />
              </svg>
            </span>
            <span className="header-streak-count">{streak}</span>
            <span className="header-streak-label">dias</span>
          </div>

          {/* Level */}
          <div className="header-level" title={`${levelName} — ${xpCur} / ${xpNext} XP`}>
            <div className="header-level-ring">
              <svg viewBox="0 0 34 34">
                <circle
                  className="header-level-ring-bg"
                  cx="17"
                  cy="17"
                  r={radius}
                />
                <circle
                  className="header-level-ring-fill"
                  cx="17"
                  cy="17"
                  r={radius}
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                />
              </svg>
              <span className="header-level-number">{level}</span>
            </div>
            <div className="header-level-info">
              <span className="header-level-label">{levelName}</span>
              <span className="header-level-xp">{xpCur}/{xpNext} XP</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
