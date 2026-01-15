/**
 * Header Component - App navigation
 */

import { Settings, Github } from 'lucide-react';
import './Header.css';

export function Header({ onOpenSettings }) {
  return (
    <header className="header">
      <div className="header-brand">
        <div className="logo">
          <span className="logo-text">Focus</span>
          <span className="logo-highlight">Reader</span>
        </div>
        <span className="tagline">RSVP Speed Reading</span>
      </div>

      <nav className="header-nav">
        <button className="nav-btn" onClick={onOpenSettings}>
          <Settings size={20} />
          <span>Settings</span>
        </button>
        <a
          className="nav-btn"
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Github size={20} />
        </a>
      </nav>
    </header>
  );
}
