import type { UserProgress } from '../types';

interface Props {
  progress: UserProgress;
  onReset: () => void;
}

export default function Header({ progress, onReset }: Props) {
  return (
    <header className="app-header">
      <div className="header-left">
        <div className="logo">
          <span className="logo-flag">🇫🇷</span>
          <div>
            <span className="logo-title">Institut Français</span>
            <span className="logo-subtitle">Language Academy</span>
          </div>
        </div>
      </div>
      <div className="header-right">
        <div className="header-stats">
          <span className="header-level">{progress.currentLevel}</span>
          <span className="header-xp">{progress.totalXP.toLocaleString()} XP</span>
          {progress.streak > 0 && (
            <span className="header-streak">🔥 {progress.streak} day{progress.streak !== 1 ? 's' : ''}</span>
          )}
        </div>
        <button className="reset-btn" onClick={() => {
          if (confirm('Reset all progress? This cannot be undone.')) onReset();
        }}>
          Reset Progress
        </button>
      </div>
    </header>
  );
}
