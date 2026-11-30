import { useEffect, useMemo, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { UrduProvider } from './context/UrduContext';
import { HomePage } from './pages/HomePage';
import { LessonPage } from './pages/LessonPage';
import { LevelPage } from './pages/LevelPage';
import type { Lesson, LevelId, UserProgress } from './types/lesson';
import {
  ALL_LEVEL_IDS,
  getLesson,
  getLessonsByLevel,
  getTotalLessonCount,
} from './utils/lessonLoader';
import {
  loadProgress,
  recordLessonCompletion,
  resetAllProgress,
  toggleUnlockOverride,
  updateLastLesson,
} from './utils/storage';

export type Route =
  | { view: 'home' }
  | { view: 'level'; levelId: LevelId }
  | { view: 'lesson'; levelId: LevelId; lessonId: string };

function parseHash(hash: string): Route {
  const clean = hash.replace(/^#\/?/, '').trim();
  if (!clean) return { view: 'home' };

  const parts = clean.split('/').filter(Boolean);

  if (parts[0] === 'level' && parts[1]) {
    const lvl = parts[1].toUpperCase() as LevelId;
    if (ALL_LEVEL_IDS.includes(lvl)) {
      return { view: 'level', levelId: lvl };
    }
  }

  if (parts[0] === 'lesson' && parts[1] && parts[2]) {
    const lvl = parts[1].toUpperCase() as LevelId;
    const lessonId = parts[2].toLowerCase();
    return { view: 'lesson', levelId: lvl, lessonId };
  }

  return { view: 'home' };
}

export function App() {
  const [route, setRoute] = useState<Route>(() =>
    parseHash(window.location.hash)
  );

  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());

  // Listen to hash changes (for browser back/forward and bookmarks)
  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseHash(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Dynamic SEO Page Titles
  useEffect(() => {
    if (route.view === 'home') {
      document.title = 'FluentPath — Master German from A1 to C2 | Interactive Lessons & Audio';
    } else if (route.view === 'level') {
      document.title = `${route.levelId} German Curriculum & Lessons | FluentPath`;
    } else if (route.view === 'lesson') {
      const l = getLesson(route.lessonId);
      if (l) {
        document.title = `${l.title} (${route.levelId}) — Free German Lesson | FluentPath`;
      } else {
        document.title = `German Lesson (${route.levelId}) | FluentPath`;
      }
    }
  }, [route]);

  // Sync route changes to window.location.hash
  const navigateHome = () => {
    window.location.hash = '#/';
  };

  const navigateLevel = (levelId: LevelId) => {
    window.location.hash = `#/level/${levelId.toLowerCase()}`;
  };

  const navigateLesson = (levelId: LevelId, lessonId: string) => {
    updateLastLesson(levelId, lessonId);
    setProgress(loadProgress());
    window.location.hash = `#/lesson/${levelId.toLowerCase()}/${lessonId.toLowerCase()}`;
  };

  const handleToggleOverride = () => {
    toggleUnlockOverride();
    setProgress(loadProgress());
  };

  const handleResetProgress = () => {
    if (
      window.confirm(
        'Are you sure you want to reset all your learning progress and scores?'
      )
    ) {
      const fresh = resetAllProgress();
      setProgress(fresh);
      navigateHome();
    }
  };

  const handleCompleteLesson = (
    lessonId: string,
    levelId: LevelId,
    score: number
  ) => {
    const updated = recordLessonCompletion(lessonId, levelId, score);
    setProgress(updated);
  };

  // Group all lessons by level dynamically (Zero code changes needed when new JSON files are added)
  const lessonsByLevel = useMemo(() => {
    const map: Record<LevelId, Lesson[]> = {
      A1: [],
      A2: [],
      B1: [],
      B2: [],
      C1: [],
      C2: [],
    };
    for (const lvl of ALL_LEVEL_IDS) {
      map[lvl] = getLessonsByLevel(lvl);
    }
    return map;
  }, []);

  const totalLessonsCount = getTotalLessonCount();
  const completedLessonsCount = Object.keys(progress.completedLessons).length;

  return (
    <ErrorBoundary>
      <UrduProvider>
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 w-full max-w-full overflow-x-hidden">
          <Navbar
            currentLevel={
              route.view === 'level'
                ? route.levelId
                : route.view === 'lesson'
                ? route.levelId
                : undefined
            }
            onNavigateHome={navigateHome}
            onNavigateLevel={navigateLevel}
            unlockedOverride={progress.unlockedOverride}
            onToggleOverride={handleToggleOverride}
            completedLessonsCount={completedLessonsCount}
            totalLessonsCount={totalLessonsCount}
          />

          <main className="flex-1 max-w-7xl w-full mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 min-w-0">
            {route.view === 'home' && (
              <HomePage
                lessonsByLevel={lessonsByLevel}
                progress={progress}
                onNavigateLevel={navigateLevel}
                onNavigateLesson={navigateLesson}
                onToggleOverride={handleToggleOverride}
              />
            )}

            {route.view === 'level' && (
              <LevelPage
                levelId={route.levelId}
                lessons={lessonsByLevel[route.levelId] || []}
                allLessonsByLevel={lessonsByLevel}
                progress={progress}
                onNavigateHome={navigateHome}
                onNavigateLesson={navigateLesson}
                onToggleOverride={handleToggleOverride}
              />
            )}

            {route.view === 'lesson' && (
              <LessonPage
                lesson={getLesson(route.lessonId)}
                levelId={route.levelId}
                allLessonsInLevel={lessonsByLevel[route.levelId] || []}
                progress={progress}
                onNavigateLevel={navigateLevel}
                onNavigateLesson={navigateLesson}
                onCompleteLesson={handleCompleteLesson}
              />
            )}
          </main>

          <Footer
            onNavigateLevel={navigateLevel}
            onResetProgress={handleResetProgress}
          />
        </div>
      </UrduProvider>
    </ErrorBoundary>
  );
}

export default App;
