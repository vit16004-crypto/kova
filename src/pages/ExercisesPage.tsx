import { useMemo, useState } from 'react';
import { navigate } from '../App';
import { EXERCISES } from '../data/exercises';
import { useNoAxial } from '../storage';
import NoAxialToggle from '../components/NoAxialToggle';
import type { MuscleGroup } from '../types';

const MUSCLE_FILTERS: (MuscleGroup | 'Все')[] = [
  'Все',
  'Ноги',
  'Грудь',
  'Спина',
  'Плечи',
  'Руки',
  'Кор',
  'Кардио',
  'Всё тело',
];

export default function ExercisesPage() {
  const [query, setQuery] = useState('');
  const [muscle, setMuscle] = useState<MuscleGroup | 'Все'>('Все');
  const [noAxial] = useNoAxial();

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EXERCISES.filter((e) => {
      const matchesQuery =
        !q || e.name.toLowerCase().includes(q) || e.muscle.toLowerCase().includes(q);
      const matchesMuscle = muscle === 'Все' || e.muscle === muscle;
      const matchesAxial = !noAxial || !e.axial;
      return matchesQuery && matchesMuscle && matchesAxial;
    });
  }, [query, muscle, noAxial]);

  const hiddenCount = noAxial ? EXERCISES.filter((e) => e.axial).length : 0;

  return (
    <div className="page">
      <header className="page-header">
        <h1>Упражнения</h1>
        <p className="subtitle">Как правильно выполнять — пошагово и с ошибками</p>
      </header>

      <NoAxialToggle />

      <input
        className="search-input"
        type="search"
        placeholder="🔍 Поиск упражнения…"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <div className="chips">
        {MUSCLE_FILTERS.map((m) => (
          <button
            key={m}
            className={`chip${muscle === m ? ' active' : ''}`}
            onClick={() => setMuscle(m)}
          >
            {m}
          </button>
        ))}
      </div>

      <div className="card-list">
        {list.map((e) => (
          <button key={e.id} className="card" onClick={() => navigate(`/exercise/${e.id}`)}>
            <span className="card-emoji">{e.emoji}</span>
            <div className="card-body">
              <div className="card-top">
                <strong>{e.name}</strong>
              </div>
              <div className="card-meta">
                <span>{e.muscle}</span>
                <span>· {e.equipment}</span>
                <span>· {e.level}</span>
              </div>
            </div>
            <span className="chevron">›</span>
          </button>
        ))}
        {list.length === 0 && <p className="empty">Ничего не найдено 😔</p>}
      </div>

      {hiddenCount > 0 && (
        <p className="filter-note">
          🛡 Скрыто {hiddenCount} упражнений с осевой нагрузкой — переключатель выше
        </p>
      )}
    </div>
  );
}
