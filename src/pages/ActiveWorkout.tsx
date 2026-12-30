import { useEffect, useMemo, useState } from 'react';
import { navigate } from '../App';
import { EXERCISES, exerciseById } from '../data/exercises';
import { templateById } from '../data/workouts';
import {
  addLog,
  formatDuration,
  newId,
  setSession,
  updateSession,
  useNoAxial,
  useSession,
} from '../storage';
import type { LoggedSet } from '../types';

function beep() {
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    osc.start();
    osc.stop(ctx.currentTime + 0.4);
  } catch {
    /* звук недоступен — не страшно */
  }
}

export default function ActiveWorkout() {
  const session = useSession();
  const [, forceTick] = useState(0);
  const [restUntil, setRestUntil] = useState<number | null>(null);
  const [restLeft, setRestLeft] = useState(0);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [noAxial] = useNoAxial();

  // таймер общего времени
  useEffect(() => {
    const id = setInterval(() => forceTick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, []);

  // таймер отдыха
  useEffect(() => {
    if (restUntil === null) return;
    const id = setInterval(() => {
      const left = Math.max(0, Math.round((restUntil - Date.now()) / 1000));
      setRestLeft(left);
      if (left <= 0) {
        setRestUntil(null);
        beep();
      }
    }, 250);
    return () => clearInterval(id);
  }, [restUntil]);

  const elapsed = useMemo(() => {
    if (!session) return 0;
    return Math.floor((Date.now() - new Date(session.startedAt).getTime()) / 1000);
  }, [session, restLeft, pickerOpen]);

  if (!session) return null;

  const startRest = (sec: number) => {
    if (sec <= 0) return;
    setRestLeft(sec);
    setRestUntil(Date.now() + sec * 1000);
  };

  const restForExercise = (exerciseId: string): number => {
    const fromTemplate = session.templateId
      ? templateById(session.templateId)?.exercises.find((e) => e.exerciseId === exerciseId)?.rest
      : undefined;
    return fromTemplate ?? 60;
  };

  const updateSet = (exIndex: number, setIndex: number, patch: Partial<LoggedSet>) => {
    updateSession((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex, i) =>
        i === exIndex
          ? { ...ex, sets: ex.sets.map((s, j) => (j === setIndex ? { ...s, ...patch } : s)) }
          : ex,
      ),
    }));
  };

  /** Единица измерения: из шаблона, иначе «раз» */
  const unitFor = (exerciseId: string): 'раз' | 'сек' =>
    session.templateId
      ? templateById(session.templateId)?.exercises.find((e) => e.exerciseId === exerciseId)
          ?.unit ?? 'раз'
      : 'раз';

  const toggleSetDone = (exIndex: number, setIndex: number, restSec: number) => {
    const s = session.exercises[exIndex].sets[setIndex];
    const nowDone = !s.done;
    updateSet(exIndex, setIndex, { done: nowDone });
    if (nowDone) startRest(restSec);
  };

  const addSet = (exIndex: number) => {
    updateSession((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex, i) =>
        i === exIndex ? { ...ex, sets: [...ex.sets, { reps: ex.sets.at(-1)?.reps ?? 10, weight: ex.sets.at(-1)?.weight ?? null }] } : ex,
      ),
    }));
  };

  const removeSet = (exIndex: number, setIndex: number) => {
    updateSession((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex, i) =>
        i === exIndex ? { ...ex, sets: ex.sets.filter((_, j) => j !== setIndex) } : ex,
      ),
    }));
  };

  const removeExercise = (exIndex: number) => {
    updateSession((prev) => ({
      ...prev,
      exercises: prev.exercises.filter((_, i) => i !== exIndex),
    }));
  };

  const addExercise = (exerciseId: string) => {
    updateSession((prev) => ({
      ...prev,
      exercises: [
        ...prev.exercises,
        { exerciseId, sets: [{ reps: 12, weight: null }] },
      ],
    }));
    setPickerOpen(false);
    setQuery('');
  };

  const finish = () => {
    if (!session) return;
    if (session.exercises.length === 0) {
      if (!confirm('Тренировка пустая. Завершить без записей?')) return;
    } else if (
      !confirm(`Завершить тренировку «${session.name}» и сохранить в дневник?`)
    ) {
      return;
    }
    const log = {
      id: newId(),
      date: session.startedAt,
      name: session.name,
      durationSec: Math.max(1, Math.floor((Date.now() - new Date(session.startedAt).getTime()) / 1000)),
      exercises: session.exercises.map((ex) => ({
        exerciseId: ex.exerciseId,
        sets: ex.sets.map((s) => ({ reps: s.reps, weight: s.weight })),
      })),
    };
    if (session.exercises.length > 0) addLog(log);
    setSession(null);
    navigate(session.exercises.length > 0 ? '/diary' : '/');
  };

  const discard = () => {
    if (!confirm('Отменить тренировку? Всё введённое будет потеряно.')) return;
    setSession(null);
    navigate('/');
  };

  const filteredExercises = EXERCISES.filter(
    (e) =>
      (!noAxial || !e.axial) && e.name.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div className="page active-page">
      <header className="active-header">
        <div className="active-title">
          <h1>{session.name}</h1>
          <span className="active-timer">⏱ {formatDuration(elapsed)}</span>
        </div>
      </header>

      {session.exercises.length === 0 && (
        <div className="empty-state">
          <p>Пока нет упражнений. Добавь первое 👇</p>
        </div>
      )}

      {session.exercises.map((ex, exIndex) => {
        const exercise = exerciseById(ex.exerciseId);
        return (
          <div key={`${ex.exerciseId}-${exIndex}`} className="card exercise-block">
            <div className="exercise-block-head">
              <span className="card-emoji">{exercise?.emoji ?? '🏋️'}</span>
              <div>
                <strong>{exercise?.name ?? ex.exerciseId}</strong>
                <div className="card-meta">
                  <span>{exercise?.muscle}</span>
                </div>
              </div>
              <button
                className="icon-btn"
                title="Убрать упражнение"
                onClick={() => removeExercise(exIndex)}
              >
                ✕
              </button>
            </div>

            <div className="sets">
              {ex.sets.map((s, setIndex) => (
                <div key={setIndex} className="set-row">
                  <span className="set-num">{setIndex + 1}</span>
                  <label className="set-field">
                    <input
                      type="number"
                      inputMode="numeric"
                      min={1}
                      value={s.reps}
                      onChange={(e) =>
                        updateSet(exIndex, setIndex, { reps: Number(e.target.value) || 0 })
                      }
                    />
                    <span>{unitFor(ex.exerciseId)}</span>
                  </label>
                  <label className="set-field">
                    <input
                      type="number"
                      inputMode="decimal"
                      min={0}
                      step={0.5}
                      placeholder="кг"
                      value={s.weight ?? ''}
                      onChange={(e) =>
                        updateSet(exIndex, setIndex, {
                          weight: e.target.value === '' ? null : Number(e.target.value),
                        })
                      }
                    />
                    <span>кг</span>
                  </label>
                  <button
                    className={`set-done${s.done ? ' done' : ''}`}
                    title="Отметить подход выполненным и начать отдых"
                    onClick={() =>
                      toggleSetDone(exIndex, setIndex, restForExercise(ex.exerciseId))
                    }
                  >
                    ✓
                  </button>
                  <button
                    className="icon-btn"
                    title="Удалить подход"
                    onClick={() => removeSet(exIndex, setIndex)}
                  >
                    −
                  </button>
                </div>
              ))}
            </div>
            <button className="btn ghost" onClick={() => addSet(exIndex)}>
              + подход
            </button>
          </div>
        );
      })}

      <button className="btn secondary" onClick={() => setPickerOpen(true)}>
        + Добавить упражнение
      </button>

      <button className="btn primary big" onClick={finish}>
        ✅ Завершить и сохранить
      </button>

      <button className="btn danger" onClick={discard}>
        ✕ Отменить тренировку
      </button>

      {restUntil !== null && (
        <div className="rest-bar">
          <div className="rest-info">
            <span>☕ Отдых</span>
            <strong className="rest-time">
              {Math.floor(restLeft / 60)}:{String(restLeft % 60).padStart(2, '0')}
            </strong>
          </div>
          <button className="btn ghost" onClick={() => setRestUntil(null)}>
            Пропустить
          </button>
        </div>
      )}

      {pickerOpen && (
        <div className="modal-overlay" onClick={() => setPickerOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <strong>Добавить упражнение</strong>
              <button className="icon-btn" onClick={() => setPickerOpen(false)}>
                ✕
              </button>
            </div>
            <input
              className="search-input"
              type="search"
              placeholder="🔍 Поиск…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
            />
            <div className="modal-list">
              {filteredExercises.map((e) => (
                <button key={e.id} className="picker-row" onClick={() => addExercise(e.id)}>
                  <span>{e.emoji}</span>
                  <span>{e.name}</span>
                  <span className="card-meta">{e.muscle}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
