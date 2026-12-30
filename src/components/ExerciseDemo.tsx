import { useState } from 'react';
import ExerciseAnimation from './ExerciseAnimation';

/**
 * Видеодемонстрации упражнений.
 * Источник: Pixabay Content License (без указания авторства, включая коммерческое
 * использование). Файлы лежат в public/demo/<id>.mp4 + постер <id>.jpg.
 * Если видео нет или не загрузилось — показываем SVG-анимацию (если она есть).
 */
const VIDEO_IDS = [
  'squat',
  'pushup',
  'plank',
  'glute-bridge',
  'crunch',
  'lunge',
  'jumping-jacks',
];

export default function ExerciseDemo({ id }: { id: string }) {
  const [failed, setFailed] = useState(false);

  if (failed || !VIDEO_IDS.includes(id)) return <ExerciseAnimation id={id} />;

  return (
    <div className="ex-anim-card">
      <video
        className="ex-video"
        src={`demo/${id}.mp4`}
        poster={`demo/${id}.jpg`}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-label="Видеодемонстрация упражнения"
        onError={() => setFailed(true)}
      />
      <span className="ex-anim-caption">▶ Демонстрация</span>
    </div>
  );
}
