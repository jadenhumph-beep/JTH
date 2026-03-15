import { useState, useEffect, useCallback } from 'react';
import type { UserProgress, CEFRLevel } from '../types';

const STORAGE_KEY = 'french_app_progress';

const initialProgress: UserProgress = {
  currentLevel: 'A1',
  completedLessons: [],
  lessonScores: {},
  totalXP: 0,
  streak: 0,
  lastStudied: null,
};

function loadProgress(): UserProgress {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return { ...initialProgress, ...JSON.parse(stored) };
  } catch {
    // ignore
  }
  return initialProgress;
}

function saveProgress(progress: UserProgress) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function useProgress() {
  const [progress, setProgress] = useState<UserProgress>(loadProgress);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const completeLesson = useCallback((lessonId: string, score: number) => {
    setProgress(prev => {
      const xpEarned = Math.round(score * 100);
      const isNewCompletion = !prev.completedLessons.includes(lessonId);
      const today = new Date().toDateString();
      const lastDay = prev.lastStudied ? new Date(prev.lastStudied).toDateString() : null;
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      const newStreak = lastDay === today
        ? prev.streak
        : lastDay === yesterday
        ? prev.streak + 1
        : 1;

      return {
        ...prev,
        completedLessons: isNewCompletion
          ? [...prev.completedLessons, lessonId]
          : prev.completedLessons,
        lessonScores: {
          ...prev.lessonScores,
          [lessonId]: Math.max(prev.lessonScores[lessonId] ?? 0, score),
        },
        totalXP: prev.totalXP + (isNewCompletion ? xpEarned : Math.max(0, xpEarned - (prev.lessonScores[lessonId] ?? 0) * 100)),
        streak: newStreak,
        lastStudied: new Date().toISOString(),
      };
    });
  }, []);

  const setLevel = useCallback((level: CEFRLevel) => {
    setProgress(prev => ({ ...prev, currentLevel: level }));
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(initialProgress);
  }, []);

  return { progress, completeLesson, setLevel, resetProgress };
}
