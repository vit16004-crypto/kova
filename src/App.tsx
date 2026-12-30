import { useEffect, useState } from 'react';
import { useSession } from './storage';
import ExercisesPage from './pages/ExercisesPage';
import ExerciseDetail from './pages/ExerciseDetail';
import WorkoutsPage from './pages/WorkoutsPage';
import ActiveWorkout from './pages/ActiveWorkout';
import DiaryPage from './pages/DiaryPage';
import StatsPage from './pages/StatsPage';
import AnimGallery from './pages/AnimGallery';

function currentRoute(): string {
  return window.location.hash.replace(/^#/, '') || '/';
}

/** Простейший hash-роутер: работает кнопка «назад» в браузере */
function useRoute(): string {
  const [route, setRoute] = useState(currentRoute);
  useEffect(() => {
    const onChange = () => setRoute(currentRoute());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

export function navigate(to: string): void {
  window.location.hash = to;
}

const NAV_ITEMS = [
  { path: '/', icon: '🏋️', label: 'Тренировки' },
  { path: '/exercises', icon: '💪', label: 'Упражнения' },
  { path: '/diary', icon: '📔', label: 'Дневник' },
  { path: '/stats', icon: '📈', label: 'Статистика' },
];

export default function App() {
  const route = useRoute();
  const session = useSession();
  const base = '/' + route.split('/')[1];

  let page: React.ReactNode;
  if (route === '/') page = <WorkoutsPage />;
  // нет активной сессии — не показываем экран тренировки (но и не дёргаем навигацию)
  else if (route === '/active') page = session ? <ActiveWorkout /> : <WorkoutsPage />;
  else if (route.startsWith('/exercise/'))
    page = <ExerciseDetail id={route.slice('/exercise/'.length)} />;
  else if (route.startsWith('/exercises')) page = <ExercisesPage />;
  else if (route.startsWith('/diary')) page = <DiaryPage />;
  else if (route.startsWith('/stats')) page = <StatsPage />;
  else if (route.startsWith('/__anim')) page = <AnimGallery />;
  else page = <WorkoutsPage />;

  const hideNav = route === '/active';

  return (
    <div className="app">
      <main className="app-main">{page}</main>
      {!hideNav && (
        <nav className="bottom-nav">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.path}
              className={`nav-item${base === item.path ? ' active' : ''}`}
              onClick={() => navigate(item.path)}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}
