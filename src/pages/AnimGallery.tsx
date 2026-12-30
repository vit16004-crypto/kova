import ExerciseAnimation, { SCENES } from '../components/ExerciseAnimation';

/** Служебная галерея анимаций (маршрут /__anim) — для проверки и отладки */
export default function AnimGallery() {
  return (
    <div className="page">
      <div className="anim-grid">
        {Object.keys(SCENES).map((id) => (
          <div key={id} className="anim-cell">
            <ExerciseAnimation id={id} />
            <span className="anim-cell-id">{id}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
