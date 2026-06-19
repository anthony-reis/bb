import { useLocation, useNavigate } from 'react-router-dom';
import './NavTabs.css';

const TABS = [
  { path: '/',            label: 'Visão geral',    icon: '📊' },
  { path: '/disciplinas', label: 'Disciplinas',    icon: '📚' },
  { path: '/questoes',    label: 'Questões',       icon: '✍️' },
  { path: '/ciclo',       label: 'Ciclo & agenda', icon: '🗓️' },
  { path: '/edital',      label: 'Edital',         icon: '📋' },
];

/**
 * Horizontal pill-shaped tab navigation.
 */
export default function NavTabs() {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <nav className="nav-tabs-wrapper" aria-label="Navegação principal">
      <div className="nav-tabs" role="tablist">
        {TABS.map((tab) => (
          <button
            key={tab.path}
            role="tab"
            aria-selected={isActive(tab.path)}
            className={`nav-tab ${isActive(tab.path) ? 'nav-tab-active' : ''}`}
            onClick={() => navigate(tab.path)}
          >
            <span className="nav-tab-icon" aria-hidden="true">
              {tab.icon}
            </span>
            <span className="nav-tab-label">{tab.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
