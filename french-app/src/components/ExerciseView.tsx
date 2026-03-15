import { useState } from 'react';
import type { Exercise } from '../types';

interface Props {
  exercises: Exercise[];
  onComplete: (score: number) => void;
}

type ExerciseState = 'answering' | 'submitted';

export default function ExerciseView({ exercises, onComplete }: Props) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState<(string | null)[]>(exercises.map(() => null));
  const [state, setState] = useState<ExerciseState>('answering');
  const [inputValue, setInputValue] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState<boolean[]>([]);

  const current = exercises[currentIdx];
  const userAnswer = userAnswers[currentIdx];

  function normalizeAnswer(s: string) {
    return s.trim().toLowerCase()
      .replace(/['']/g, "'")
      .replace(/\s+/g, ' ');
  }

  function checkAnswer(given: string, expected: string | string[]): boolean {
    const norm = normalizeAnswer(given);
    if (Array.isArray(expected)) {
      return expected.some(e => normalizeAnswer(e) === norm);
    }
    return normalizeAnswer(expected) === norm;
  }

  function handleSelect(option: string) {
    if (state === 'submitted') return;
    setUserAnswers(prev => {
      const copy = [...prev];
      copy[currentIdx] = option;
      return copy;
    });
  }

  function handleSubmitCurrent() {
    const answer = current.type === 'multiple-choice' ? userAnswer : inputValue;
    if (!answer) return;
    if (current.type !== 'multiple-choice') {
      setUserAnswers(prev => {
        const copy = [...prev];
        copy[currentIdx] = inputValue;
        return copy;
      });
    }
    setState('submitted');
  }

  function handleNext() {
    if (currentIdx < exercises.length - 1) {
      setCurrentIdx(prev => prev + 1);
      setInputValue('');
      setState('answering');
    } else {
      // All done — compute results
      const finalAnswers = current.type !== 'multiple-choice'
        ? [...userAnswers.slice(0, currentIdx), inputValue, ...userAnswers.slice(currentIdx + 1)]
        : userAnswers;

      const resultArr = exercises.map((ex, i) => {
        const given = finalAnswers[i] ?? '';
        return checkAnswer(given, ex.answer);
      });
      setResults(resultArr);
      setShowResults(true);
    }
  }

  if (showResults) {
    const correct = results.filter(Boolean).length;
    const score = correct / exercises.length;
    const pct = Math.round(score * 100);

    return (
      <div className="results-panel">
        <div className={`score-circle ${pct >= 80 ? 'great' : pct >= 50 ? 'ok' : 'poor'}`}>
          <span className="score-pct">{pct}%</span>
          <span className="score-sub">{correct}/{exercises.length} correct</span>
        </div>

        <p className="score-message">
          {pct === 100
            ? 'Parfait ! You answered every question correctly.'
            : pct >= 80
            ? 'Très bien ! Excellent work. Review the questions you missed.'
            : pct >= 50
            ? 'Pas mal. You have a solid foundation — review the grammar and try again.'
            : 'Continue à travailler. Review the vocabulary and grammar carefully, then retry.'}
        </p>

        <div className="results-list">
          {exercises.map((ex, i) => (
            <div key={ex.id} className={`result-item ${results[i] ? 'correct' : 'incorrect'}`}>
              <div className="result-indicator">{results[i] ? '✓' : '✗'}</div>
              <div className="result-content">
                <p className="result-prompt">{ex.prompt}</p>
                <p className="result-your-answer">
                  <span className="answer-label">Your answer: </span>
                  <span className={results[i] ? 'answer-correct-text' : 'answer-wrong-text'}>
                    {userAnswers[i] ?? '(no answer)'}
                  </span>
                </p>
                {!results[i] && (
                  <p className="result-correct-answer">
                    <span className="answer-label">Correct: </span>
                    <span className="answer-correct-text">
                      {Array.isArray(ex.answer) ? ex.answer[0] : ex.answer}
                    </span>
                  </p>
                )}
                {ex.explanation && (
                  <p className="result-explanation">{ex.explanation}</p>
                )}
              </div>
            </div>
          ))}
        </div>

        <button className="complete-btn" onClick={() => onComplete(score)}>
          {pct === 100 ? 'Complete Lesson ★' : 'Save Score & Return'}
        </button>
      </div>
    );
  }

  const isLastExercise = currentIdx === exercises.length - 1;
  const currentAnswerGiven = current.type === 'multiple-choice' ? !!userAnswer : inputValue.trim().length > 0;
  const submittedAnswer = current.type === 'multiple-choice' ? userAnswer : inputValue;
  const isCurrentCorrect = state === 'submitted' && submittedAnswer
    ? checkAnswer(submittedAnswer, current.answer)
    : false;

  return (
    <div className="exercise-view">
      {/* Progress */}
      <div className="ex-progress">
        <div className="ex-progress-bar">
          <div className="ex-progress-fill" style={{ width: `${(currentIdx / exercises.length) * 100}%` }} />
        </div>
        <span className="ex-progress-text">Question {currentIdx + 1} of {exercises.length}</span>
      </div>

      {/* Type badge */}
      <div className="ex-type-badge">
        {current.type === 'multiple-choice' && 'Multiple Choice'}
        {current.type === 'fill-blank' && 'Fill in the Blank'}
        {current.type === 'translation' && 'Translation'}
        {current.type === 'matching' && 'Matching'}
      </div>

      {/* Prompt */}
      <div className="ex-prompt">{current.prompt}</div>

      {/* Hint */}
      {current.hint && state === 'answering' && (
        <details className="hint-details">
          <summary>Hint</summary>
          <p>{current.hint}</p>
        </details>
      )}

      {/* Input area */}
      {current.type === 'multiple-choice' && current.options && (
        <div className="options-grid">
          {current.options.map(option => {
            let cls = 'option-btn';
            if (state === 'submitted') {
              const isCorrectOption = checkAnswer(option, current.answer);
              const isSelected = userAnswer === option;
              if (isCorrectOption) cls += ' correct';
              else if (isSelected) cls += ' wrong';
            } else if (userAnswer === option) {
              cls += ' selected';
            }
            return (
              <button key={option} className={cls} onClick={() => handleSelect(option)}>
                {option}
              </button>
            );
          })}
        </div>
      )}

      {(current.type === 'fill-blank' || current.type === 'translation') && (
        <div className="text-input-area">
          <input
            type="text"
            className={`text-input ${state === 'submitted' ? (isCurrentCorrect ? 'input-correct' : 'input-wrong') : ''}`}
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && state === 'answering') handleSubmitCurrent(); }}
            disabled={state === 'submitted'}
            placeholder="Type your answer here…"
            autoFocus
          />
          {state === 'submitted' && !isCurrentCorrect && (
            <p className="correct-answer-reveal">
              Correct answer: <strong>{Array.isArray(current.answer) ? current.answer[0] : current.answer}</strong>
            </p>
          )}
        </div>
      )}

      {/* Feedback */}
      {state === 'submitted' && (
        <div className={`feedback-panel ${isCurrentCorrect ? 'feedback-correct' : 'feedback-wrong'}`}>
          {isCurrentCorrect ? (
            <><span className="feedback-icon">✓</span> Correct!</>
          ) : (
            <><span className="feedback-icon">✗</span> Not quite.</>
          )}
          {current.explanation && <p className="feedback-explanation">{current.explanation}</p>}
        </div>
      )}

      {/* Action buttons */}
      <div className="ex-actions">
        {state === 'answering' ? (
          <button
            className="submit-btn"
            onClick={handleSubmitCurrent}
            disabled={!currentAnswerGiven}
          >
            Check Answer
          </button>
        ) : (
          <button className="next-btn" onClick={handleNext}>
            {isLastExercise ? 'See Results →' : 'Next Question →'}
          </button>
        )}
      </div>
    </div>
  );
}
