import { navigate } from '../App';
import { WORKOUT_TEMPLATES } from '../data/workouts';
import { AXIAL_IDS } from '../data/exercises';
import { setSession, useNoAxial } from '../storage';
import NoAxialToggle from '../components/NoAxialToggle';
import type { WorkoutTemplate } from '../types';

function startTemplate(t: WorkoutTemplate, noAxial: boolean) {
  const exercises = t.exercises.filter((we) => !noAxial || !AXIAL_IDS.has(we.exerciseId));
  if (exercises.length === 0) {
    alert('В этой тренировке только упражнения с осевой нагрузкой — они скрыты фильтром.');
    return;
  }
  setSession({
    templateId: t.id,
    name: t.name,
    startedAt: new Date().toISOString(),
    exercises: exercises.map((we) => ({
      exerciseId: we.exerciseId,
      sets: Array.from({ length: we.sets }, () => ({
        reps: we.reps,
        weight: null,
      })),
    })),
  });
  navigate('/active');
}

function startFree() {
  setSession({
    name: 'Свободная тренировка',
    startedAt: new Date().toISOString(),
    exercises: [],
  });
  navigate('/active');
}

const LEVEL_EMOJI: Record<string, string> = {
  Начальный: '🟢',
  Средний: '🟡',
  Продвинутый: '🔴',
};

export default function WorkoutsPage() {
  const [noAxial] = useNoAxial();

  return (
    <div className="page">
      <header className="page-header">
        <h1>Тренировки</h1>
        <p className="subtitle">Выбери готовую тренировку или начни свою</p>
      </header>

      <NoAxialToggle />

      <button className="card primary-action" onClick={startFree}>
        <span className="card-emoji">✨</span>
        <div>
          <strong>Свободная тренировка</strong>
          <span className="card-sub">Собери свою сессию из упражнений</span>
        </div>
        <span className="chevron">›</span>
      </button>

      <div className="section-title">Готовые программы</div>

      <div className="card-list">
        {WORKOUT_TEMPLATES.map((t) => {
          const hidden = noAxial
            ? t.exercises.filter((we) => AXIAL_IDS.has(we.exerciseId)).length
            : 0;
          const visible = t.exercises.length - hidden;
          return (
            <button
              key={t.id}
              className="card workout-card"
              onClick={() => startTemplate(t, noAxial)}
            >
              <span className="card-emoji">{t.emoji}</span>
              <div className="card-body">
                <div className="card-top">
                  <strong>{t.name}</strong>
                  <span className="level-badge">{LEVEL_EMOJI[t.level]} {t.level}</span>
                </div>
                <span className="card-sub">{t.description}</span>
                <div className="card-meta">
                  <span>⏱ {t.durationMin} мин</span>
                  <span>· {visible} упражнений</span>
                  <span>· {t.muscles.join(', ')}</span>
                </div>
                {hidden > 0 && (
                  <span className="axial-badge">🛡 {hidden} упр. скрыто</span>
                )}
              </div>
              <span className="chevron">›</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
