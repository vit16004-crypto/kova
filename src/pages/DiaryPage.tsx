import { useState } from 'react';
import { navigate } from '../App';
import { exerciseById } from '../data/exercises';
import { formatDate, formatDuration, formatTime, useLogs } from '../storage';
import type { WorkoutLog } from '../types';

function LogCard({ log, onDelete }: { log: WorkoutLog; onDelete: () => void }) {
  const [open, setOpen] = useState(false);
  const totalSets = log.exercises.reduce((n, ex) => n + ex.sets.length, 0);

  return (
    <div className="card log-card">
      <button className="log-head" onClick={() => setOpen(!open)}>
        <div>
          <strong>{log.name}</strong>
          <div className="card-meta">
            <span>{formatDate(log.date)}</span>
            <span>· {formatTime(log.date)}</span>
            <span>· {formatDuration(log.durationSec)}</span>
          </div>
        </div>
        <div className="log-right">
          <span className="log-badge">
            {log.exercises.length} упр. / {totalSets} подх.
          </span>
          <span className={`chevron${open ? ' rotated' : ''}`}>›</span>
        </div>
      </button>

      {open && (
        <div className="log-details">
          {log.exercises.map((ex, i) => {
            const exercise = exerciseById(ex.exerciseId);
            const setsText = ex.sets
              .map((s) => (s.weight ? `${s.reps}×${s.weight}кг` : `${s.reps} раз`))
              .join(', ');
            return (
              <div key={i} className="log-ex">
                <span>
                  {exercise?.emoji ?? '🏋️'} {exercise?.name ?? ex.exerciseId}
                </span>
                <span className="log-sets">{setsText}</span>
              </div>
            );
          })}
          {log.note && <p className="log-note">📝 {log.note}</p>}
          <button
            className="btn danger"
            onClick={() => {
              if (confirm('Удалить эту запись?')) onDelete();
            }}
          >
            🗑 Удалить запись
          </button>
        </div>
      )}
    </div>
  );
}

export default function DiaryPage() {
  const [logs, setLogs] = useLogs();

  // группировка по месяцам
  const groups = new Map<string, WorkoutLog[]>();
  logs.forEach((log) => {
    const key = new Date(log.date).toLocaleDateString('ru-RU', {
      month: 'long',
      year: 'numeric',
    });
    groups.set(key, [...(groups.get(key) ?? []), log]);
  });

  const deleteLog = (id: string) => setLogs((prev) => prev.filter((l) => l.id !== id));

  return (
    <div className="page">
      <header className="page-header">
        <h1>Дневник</h1>
        <p className="subtitle">
          {logs.length > 0
            ? `Всего записей: ${logs.length}`
            : 'Здесь появятся твои тренировки'}
        </p>
      </header>

      {logs.length === 0 && (
        <div className="empty-state">
          <span className="empty-emoji">📔</span>
          <p>Дневник пуст. Проведи первую тренировку — и она появится здесь.</p>
          <button className="btn primary" onClick={() => navigate('/')}>
            Начать тренировку
          </button>
        </div>
      )}

      {[...groups.entries()].map(([month, items]) => (
        <section key={month}>
          <div className="section-title">{month}</div>
          <div className="card-list">
            {items.map((log) => (
              <LogCard key={log.id} log={log} onDelete={() => deleteLog(log.id)} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
