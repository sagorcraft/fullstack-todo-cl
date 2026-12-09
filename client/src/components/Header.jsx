import { useState } from 'react';
import { useTheme } from '../useTheme';
import { unleashTornado } from '../tornado';
import { MoonIcon, SunIcon, TornadoIcon } from './Icons';

export default function Header({ user, onLogout }) {
  const { theme, toggle } = useTheme();
  const isDark = theme === 'dark';
  const [storming, setStorming] = useState(false);

  const startTornado = () => {
    setStorming(true);
    unleashTornado().finally(() => setStorming(false));
  };

  return (
    <header className="header">
      {/* one span per letter so the tornado can fling them separately */}
      <h1 className="logo" aria-label="TODO">
        {[...'TODO'].map((ch, i) => (
          <span key={i} className="logo-letter" aria-hidden="true">
            {ch}
          </span>
        ))}
      </h1>
      <div className="header-actions">
        {user && (
          <div className="user">
            <span>Hi, {user.name}</span>
            <button className="logout" onClick={onLogout}>Log out</button>
          </div>
        )}
        <button
          className="tornado-btn"
          onClick={startTornado}
          disabled={storming}
          aria-label="Unleash a tornado"
          title="Unleash a tornado (just for fun)"
        >
          <TornadoIcon />
          <span className="tornado-label">Tornado</span>
        </button>
        <button
          className="theme-toggle"
          onClick={toggle}
          aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          {isDark ? <SunIcon /> : <MoonIcon />}
        </button>
      </div>
    </header>
  );
}
