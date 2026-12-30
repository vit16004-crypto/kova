import { useMemo, useState } from 'react';
import { exerciseById } from '../data/exercises';
import { usedExerciseIds, weekKey, useLogs } from '../storage';
import type { WorkoutLog } from '../types';

/** Столбчатая диаграмма */
function BarChart({ data, unit }: { data: { label: string; value: number }[]; unit: string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="chart">
      <div className="chart-bars">
        {data.map((d, i) => (
          <div key={i} className="chart-col" title={`${d.label}: ${d.value} ${unit}`}>
            <span className="chart-value">{d.value || ''}</span>
            <div
              className="chart-bar"
              style={{ height: `${Math.max(d.value > 0 ? 4 : 0, (d.value / max) * 100)}%` }}
            />
            <span className="chart-label">{d.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

interface Pr {
  bestWeight: { weight: number; date: string } | null;
  bestReps: { reps: number; date: string } | null;
}

function computePrs(logs: WorkoutLog[]): Map<string, Pr> {
  const map = new Map<string, Pr>();
  logs.forEach((log) =>
    log.exercises.forEach((ex) => {
      const pr = map.get(ex.exerciseId) ?? { bestWeight: null, bestReps: null };
      ex.sets.forEach((s) => {
        if (s.weight && (!pr.bestWeight || s.weight > pr.bestWeight.weight)) {
          pr.bestWeight = { weight: s.weight, date: log.date };
        }
        if (!pr.bestReps || s.reps > pr.bestReps.reps) {
          pr.bestReps = { reps: s.reps, date: log.date };
        }
      });
      map.set(ex.exerciseId, pr);
    }),
  );
  return map;
}

export default function StatsPage() {
  const [logs] = useLogs();
  const [exerciseId, setExerciseId] = useState<string>('');

  // последние 8 недель
  const weekly = useMemo(() => {
    const now = new Date();
    const weeks: { key: string; label: string; workouts: number; minutes: number }[] = [];
    for (let i = 7; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i * 7);
      weeks.push({ key: weekKey(d), label: `${d.getDate()}.${d.getMonth() + 1}`, workouts: 0, minutes: 0 });
    }
    logs.forEach((log) => {
      const w = weeks.find((x) => x.key === weekKey(log.date));
      if (w) {
        w.workouts += 1;
        w.minutes += Math.round(log.durationSec / 60);
      }
    });
    return weeks;
  }, [logs]);

  const prs = useMemo(() => computePrs(logs), [logs]);
  const usedIds = usedExerciseIds(logs);

  const thisWeek = weekly.at(-1)?.workouts ?? 0;
  const totalSets = logs.reduce(
    (n, log) => n + log.exercises.reduce((m, ex) => m + ex.sets.length, 0),
    0,
  );
  const totalMinutes = Math.round(logs.reduce((n, log) => n + log.durationSec, 0) / 60);

  // динамика по выбранному упражнению: лучший подход в каждой тренировке
  const progression = useMemo(() => {
    if (!exerciseId) return [];
    return logs
      .filter((log) => log.exercises.some((ex) => ex.exerciseId === exerciseId))
      .slice(0, 10)
      .reverse()
      .map((log) => {
        const ex = log.exercises.find((x) => x.exerciseId === exerciseId)!;
        const hasWeight = ex.sets.some((s) => s.weight);
        const value = hasWeight
          ? Math.max(...ex.sets.map((s) => s.weight ?? 0))
          : Math.max(...ex.sets.map((s) => s.reps));
        return {
          label: new Date(log.date).toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' }),
          value,
          unit: hasWeight ? 'кг' : 'раз',
        };
      });
  }, [logs, exerciseId]);

  const prList = [...prs.entries()]
    .map(([id, pr]) => ({ exercise: exerciseById(id), pr }))
    .filter((x) => x.exercise)
    .sort((a, b) => (b.pr.bestWeight?.weight ?? 0) - (a.pr.bestWeight?.weight ?? 0));

  return (
    <div className="page">
      <header className="page-header">
        <h1>Статистика</h1>
        <p className="subtitle">Динамика твоих показателей</p>
      </header>

      {logs.length === 0 ? (
        <div className="empty-state">
          <span className="empty-emoji">📈</span>
          <p>Пока нет данных. Проведи хотя бы одну тренировку, чтобы увидеть прогресс.</p>
        </div>
      ) : (
        <>
          <div className="stat-grid">
            <div className="stat-card">
              <span className="stat-value">{thisWeek}</span>
              <span className="stat-label">тренировок на этой неделе</span>
            </div>
            <div className="stat-card">
              <span className="stat-value">{logs.length}</span>
              <span className="stat-label">всего тренировок</span>
            </div>
            <div className="stat-card">
              <span className="stat-value">{totalSets}</span>
              <span className="stat-label">подходов выполнено</span>
            </div>
            <div className="stat-card">
              <span className="stat-value">{totalMinutes}</span>
              <span className="stat-label">минут на тренировках</span>
            </div>
          </div>

          <section className="section">
            <div className="section-title">Тренировки по неделям (8 недель)</div>
            <div className="card chart-card">
              <BarChart
                data={weekly.map((w) => ({ label: w.label, value: w.workouts }))}
                unit="тренировок"
              />
            </div>
          </section>

          <section className="section">
            <div className="section-title">Минуты по неделям</div>
            <div className="card chart-card">
              <BarChart data={weekly.map((w) => ({ label: w.label, value: w.minutes }))} unit="мин" />
            </div>
          </section>

          <section className="section">
            <div className="section-title">Динамика упражнения</div>
            <div className="card chart-card">
              <select
                className="select"
                value={exerciseId}
                onChange={(e) => setExerciseId(e.target.value)}
              >
                <option value="">— выбери упражнение —</option>
                {usedIds.map((id) => (
                  <option key={id} value={id}>
                    {exerciseById(id)?.name ?? id}
                  </option>
                ))}
              </select>
              {exerciseId && progression.length > 0 && (
                <BarChart data={progression} unit={progression[0].unit} />
              )}
              {exerciseId && progression.length === 0 && (
                <p className="empty">Нет данных по этому упражнению</p>
              )}
            </div>
          </section>

          <section className="section">
            <div className="section-title">🏆 Личные рекорды</div>
            <div className="card-list">
              {prList.map(({ exercise, pr }) => (
                <div key={exercise!.id} className="card pr-card">
                  <span className="card-emoji">{exercise!.emoji}</span>
                  <div className="card-body">
                    <strong>{exercise!.name}</strong>
                    <div className="card-meta">
                      {pr.bestWeight && (
                        <span>
                          ⚖️ {pr.bestWeight.weight} кг (
                          {new Date(pr.bestWeight.date).toLocaleDateString('ru-RU')})
                        </span>
                      )}
                      {pr.bestReps && <span> · 🔁 {pr.bestReps.reps} раз</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
