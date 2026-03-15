import type { Lesson, UserProgress } from '../types';
import { levelDescriptions } from '../data/curriculum';

interface Props {
  lessons: Lesson[];
  progress: UserProgress;
  onSelectLesson: (lesson: Lesson) => void;
}

const LEVEL_ORDER = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;

export default function Dashboard({ lessons, progress, onSelectLesson }: Props) {
  const grouped = LEVEL_ORDER.map(level => ({
    level,
    meta: levelDescriptions[level],
    lessons: lessons.filter(l => l.level === level),
  }));

  const completedCount = progress.completedLessons.length;
  const totalLessons = lessons.length;
  const pct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  return (
    <div className="dashboard">
      {/* Stats bar */}
      <div className="stats-bar">
        <div className="stat-card">
          <span className="stat-value">{progress.totalXP.toLocaleString()}</span>
          <span className="stat-label">Total XP</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{progress.streak}</span>
          <span className="stat-label">Day Streak</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{completedCount}/{totalLessons}</span>
          <span className="stat-label">Lessons Done</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{pct}%</span>
          <span className="stat-label">Overall Progress</span>
        </div>
      </div>

      {/* Overall progress bar */}
      <div className="overall-progress-container">
        <div className="overall-progress-bar">
          <div className="overall-progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <span className="overall-progress-label">Path to fluency: {pct}%</span>
      </div>

      {/* Levels */}
      {grouped.map(({ level, meta, lessons: lvlLessons }) => {
        const lvlCompleted = lvlLessons.filter(l => progress.completedLessons.includes(l.id)).length;
        const isCurrentLevel = progress.currentLevel === level;
        const levelIdx = LEVEL_ORDER.indexOf(level);
        const currentIdx = LEVEL_ORDER.indexOf(progress.currentLevel);
        const isLocked = levelIdx > currentIdx + 1;

        return (
          <section key={level} className={`level-section ${isCurrentLevel ? 'current-level' : ''} ${isLocked ? 'locked-level' : ''}`}>
            <div className="level-header">
              <div className="level-badge" style={{ background: meta.color }}>
                {level}
              </div>
              <div className="level-info">
                <h2 className="level-title">{meta.label}</h2>
                <p className="level-description">{meta.description}</p>
              </div>
              <div className="level-progress-info">
                {isLocked ? (
                  <span className="lock-indicator">🔒 Complete prior levels to unlock</span>
                ) : (
                  <span className="lesson-count">{lvlCompleted}/{lvlLessons.length} lessons</span>
                )}
              </div>
            </div>

            {lvlLessons.length === 0 ? (
              <p className="coming-soon">Lessons for this level are coming soon.</p>
            ) : (
              <div className="lesson-grid">
                {lvlLessons.map((lesson, idx) => {
                  const isComplete = progress.completedLessons.includes(lesson.id);
                  const score = progress.lessonScores[lesson.id];
                  const isAvailable = !isLocked && (idx === 0 || progress.completedLessons.includes(lvlLessons[idx - 1]?.id));

                  return (
                    <button
                      key={lesson.id}
                      className={`lesson-card ${isComplete ? 'complete' : ''} ${!isAvailable ? 'unavailable' : ''}`}
                      onClick={() => isAvailable && onSelectLesson(lesson)}
                      disabled={!isAvailable}
                    >
                      <div className="lesson-card-header">
                        <span className="unit-badge">Unit {lesson.unit}</span>
                        {isComplete && <span className="checkmark">✓</span>}
                      </div>
                      <h3 className="lesson-card-title">{lesson.title}</h3>
                      <p className="lesson-card-subtitle">{lesson.subtitle}</p>
                      {isComplete && score !== undefined && (
                        <div className="lesson-score">
                          <div className="score-bar">
                            <div className="score-fill" style={{ width: `${score * 100}%` }} />
                          </div>
                          <span className="score-text">{Math.round(score * 100)}%</span>
                        </div>
                      )}
                      {!isAvailable && !isLocked && (
                        <p className="lesson-unlock-hint">Complete the previous lesson first</p>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
