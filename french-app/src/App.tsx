import { useState } from 'react';
import type { Lesson } from './types';
import { lessons } from './data/curriculum';
import { useProgress } from './hooks/useProgress';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import LessonView from './components/LessonView';
import './App.css';

export default function App() {
  const { progress, completeLesson, resetProgress } = useProgress();
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);

  function handleCompleteLesson(score: number) {
    if (activeLesson) {
      completeLesson(activeLesson.id, score);
      setActiveLesson(null);
    }
  }

  return (
    <div className="app">
      <Header progress={progress} onReset={resetProgress} />
      <main className="app-main">
        {activeLesson ? (
          <LessonView
            lesson={activeLesson}
            initialScore={progress.lessonScores[activeLesson.id]}
            onComplete={handleCompleteLesson}
            onBack={() => setActiveLesson(null)}
          />
        ) : (
          <Dashboard
            lessons={lessons}
            progress={progress}
            onSelectLesson={setActiveLesson}
          />
        )}
      </main>
      <footer className="app-footer">
        <p>Institut Français · Language Academy · A1 → C2 Programme</p>
      </footer>
    </div>
  );
}
