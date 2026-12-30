import { navigate } from '../App';
import { exerciseById } from '../data/exercises';
import ExerciseAnimation from '../components/ExerciseAnimation';

export default function ExerciseDetail({ id }: { id: string }) {
  const ex = exerciseById(id);

  if (!ex) {
    return (
      <div className="page">
        <p className="empty">Упражнение не найдено</p>
        <button className="btn secondary" onClick={() => navigate('/exercises')}>
          ← К списку
        </button>
      </div>
    );
  }

  return (
    <div className="page detail-page">
      <header className="detail-header">
        <span className="detail-emoji">{ex.emoji}</span>
        <h1>{ex.name}</h1>
        <div className="card-meta centered">
          <span>{ex.muscle}</span>
          <span>· {ex.equipment}</span>
          <span>· {ex.level}</span>
        </div>
      </header>

      {ex.axial && (
        <div className="axial-warning">
          ⚠️ Упражнение с осевой/ударной нагрузкой на позвоночник. При грыже шейного
          отдела рекомендуется пропускать — фильтр «Без осевой нагрузки» скрывает его
          из списков и тренировок.
        </div>
      )}

      <ExerciseAnimation id={ex.id} />

      <section className="section">
        <div className="section-title">Как правильно делать</div>
        <ol className="steps">
          {ex.steps.map((step, i) => (
            <li key={i}>
              <span className="step-num">{i + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="section">
        <div className="section-title">⛔ Частые ошибки</div>
        <ul className="mistakes">
          {ex.mistakes.map((m, i) => (
            <li key={i}>{m}</li>
          ))}
        </ul>
      </section>

      {ex.tip && (
        <section className="section">
          <div className="section-title">💡 Совет</div>
          <div className="tip-box">{ex.tip}</div>
        </section>
      )}

      <div className="bottom-bar">
        <button className="btn secondary big" onClick={() => navigate('/exercises')}>
          ← Назад к упражнениям
        </button>
      </div>
    </div>
  );
}
