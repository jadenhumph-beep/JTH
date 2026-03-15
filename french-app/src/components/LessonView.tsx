import { useState } from 'react';
import type { Lesson } from '../types';
import ExerciseView from './ExerciseView';

type Tab = 'vocabulary' | 'grammar' | 'practice';

interface Props {
  lesson: Lesson;
  initialScore?: number;
  onComplete: (score: number) => void;
  onBack: () => void;
}

export default function LessonView({ lesson, initialScore, onComplete, onBack }: Props) {
  const [tab, setTab] = useState<Tab>('vocabulary');
  const [practiceStarted, setPracticeStarted] = useState(false);
  const [showPronunciation, setShowPronunciation] = useState<Record<number, boolean>>({});

  const togglePronunciation = (idx: number) => {
    setShowPronunciation(prev => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="lesson-view">
      {/* Header */}
      <div className="lesson-header">
        <button className="back-btn" onClick={onBack}>← Back to Dashboard</button>
        <div className="lesson-title-block">
          <span className="level-tag">{lesson.level} · Unit {lesson.unit}</span>
          <h1>{lesson.title}</h1>
          <p className="lesson-subtitle-text">{lesson.subtitle}</p>
        </div>
        {initialScore !== undefined && (
          <div className="best-score-badge">
            Best: {Math.round(initialScore * 100)}%
          </div>
        )}
      </div>

      {/* Objectives */}
      <div className="objectives-panel">
        <h3>Learning Objectives</h3>
        <ul>
          {lesson.objectives.map((obj, i) => (
            <li key={i}>{obj}</li>
          ))}
        </ul>
      </div>

      {/* Tabs */}
      <div className="tab-bar">
        {(['vocabulary', 'grammar', 'practice'] as Tab[]).map(t => (
          <button
            key={t}
            className={`tab-btn ${tab === t ? 'active' : ''}`}
            onClick={() => { setTab(t); setPracticeStarted(false); }}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
            {t === 'vocabulary' && <span className="tab-count">{lesson.vocabulary.length}</span>}
            {t === 'grammar' && <span className="tab-count">{lesson.grammar.length}</span>}
            {t === 'practice' && <span className="tab-count">{lesson.exercises.length}</span>}
          </button>
        ))}
      </div>

      {/* Vocabulary Tab */}
      {tab === 'vocabulary' && (
        <div className="vocab-section">
          <p className="section-intro">
            Study each word carefully. Click <strong>Show pronunciation</strong> to see a phonetic guide.
          </p>
          <div className="vocab-table">
            <div className="vocab-table-header">
              <span>French</span>
              <span>English</span>
              <span>Example</span>
            </div>
            {lesson.vocabulary.map((item, i) => (
              <div key={i} className="vocab-row">
                <div className="vocab-french">
                  <strong>{item.french}</strong>
                  {item.pronunciation && (
                    <button
                      className="pronunciation-btn"
                      onClick={() => togglePronunciation(i)}
                    >
                      {showPronunciation[i] ? '▲ Hide' : '🔊 Pronounce'}
                    </button>
                  )}
                  {showPronunciation[i] && item.pronunciation && (
                    <span className="pronunciation-text">[{item.pronunciation}]</span>
                  )}
                </div>
                <div className="vocab-english">{item.english}</div>
                <div className="vocab-example">
                  {item.example ? (
                    <>
                      <em>{item.example}</em>
                      {item.exampleTranslation && (
                        <span className="example-translation"> — {item.exampleTranslation}</span>
                      )}
                    </>
                  ) : '—'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Grammar Tab */}
      {tab === 'grammar' && (
        <div className="grammar-section">
          <p className="section-intro">
            Study each grammar rule and its examples before attempting the practice exercises.
          </p>
          {lesson.grammar.map((rule, i) => (
            <div key={i} className="grammar-card">
              <h3 className="grammar-rule-title">{rule.title}</h3>
              <p
                className="grammar-explanation"
                dangerouslySetInnerHTML={{ __html: rule.explanation.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>') }}
              />
              <div className="grammar-examples">
                <h4>Examples</h4>
                {rule.examples.map((ex, j) => (
                  <div key={j} className="grammar-example-row">
                    <span className="grammar-ex-french">{ex.french}</span>
                    <span className="grammar-ex-arrow">→</span>
                    <span className="grammar-ex-english">{ex.english}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Practice Tab */}
      {tab === 'practice' && (
        <div className="practice-section">
          {!practiceStarted ? (
            <div className="practice-intro">
              <h3>Ready to Practice?</h3>
              <p>
                You will answer <strong>{lesson.exercises.length} exercises</strong> covering
                vocabulary, grammar, and translation from this lesson.
              </p>
              <p>Review the Vocabulary and Grammar tabs before you begin. Take your time — accuracy matters.</p>
              <button className="start-btn" onClick={() => setPracticeStarted(true)}>
                Begin Practice Session →
              </button>
            </div>
          ) : (
            <ExerciseView
              exercises={lesson.exercises}
              onComplete={onComplete}
            />
          )}
        </div>
      )}
    </div>
  );
}
