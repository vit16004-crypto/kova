import { useNoAxial } from '../storage';

/**
 * Переключатель «без осевой нагрузки»: скрывает прыжки и упражнения
 * с нагрузкой над головой (рекомендация при грыже шейного отдела).
 */
export default function NoAxialToggle() {
  const [on, setOn] = useNoAxial();
  return (
    <button
      className={`axial-toggle${on ? ' on' : ''}`}
      onClick={() => setOn(!on)}
      aria-pressed={on}
      title="Скрывать упражнения с осевой и ударной нагрузкой на позвоночник"
    >
      <span className="axial-text">
        <strong>🛡 Без осевой нагрузки</strong>
        <span className="card-sub">
          {on
            ? 'Прыжки и жимы над головой скрыты'
            : 'Сейчас показываются все упражнения'}
        </span>
      </span>
      <span className="axial-switch" aria-hidden="true" />
    </button>
  );
}
