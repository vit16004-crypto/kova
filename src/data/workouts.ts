import type { WorkoutTemplate } from '../types';

/** Готовые тренировки для дома */
export const WORKOUT_TEMPLATES: WorkoutTemplate[] = [
  {
    id: 'full-beginner',
    name: 'Всё тело для новичка',
    emoji: '🌱',
    description:
      'Первая тренировка дома: базовые движения на все группы мышц без инвентаря. Подходит, если ты только начинаешь.',
    level: 'Начальный',
    muscles: ['Ноги', 'Грудь', 'Кор', 'Спина'],
    durationMin: 25,
    exercises: [
      { exerciseId: 'squat', sets: 3, reps: 12, unit: 'раз', rest: 60 },
      { exerciseId: 'pushup-knees', sets: 3, reps: 8, unit: 'раз', rest: 60 },
      { exerciseId: 'glute-bridge', sets: 3, reps: 12, unit: 'раз', rest: 60 },
      { exerciseId: 'superman', sets: 3, reps: 10, unit: 'раз', rest: 45 },
      { exerciseId: 'plank', sets: 3, reps: 30, unit: 'сек', rest: 45 },
      { exerciseId: 'crunch', sets: 2, reps: 15, unit: 'раз', rest: 45 },
    ],
  },
  {
    id: 'upper',
    name: 'Верх тела',
    emoji: '💪',
    description:
      'Грудь, спина, плечи и руки. Отжимания и их варианты плюс упражнения на осанку.',
    level: 'Средний',
    muscles: ['Грудь', 'Спина', 'Плечи', 'Руки'],
    durationMin: 30,
    exercises: [
      { exerciseId: 'pushup', sets: 4, reps: 10, unit: 'раз', rest: 75 },
      { exerciseId: 'bent-row', sets: 3, reps: 12, unit: 'раз', rest: 60 },
      { exerciseId: 'pike-pushup', sets: 3, reps: 8, unit: 'раз', rest: 75 },
      { exerciseId: 'chair-dips', sets: 3, reps: 10, unit: 'раз', rest: 60 },
      { exerciseId: 'reverse-fly', sets: 3, reps: 15, unit: 'раз', rest: 45 },
      { exerciseId: 'plank', sets: 3, reps: 40, unit: 'сек', rest: 45 },
    ],
  },
  {
    id: 'legs',
    name: 'Ноги и ягодицы',
    emoji: '🦵',
    description:
      'Квадрицепсы, бёдра и ягодицы. Приседания, выпады и статика — всё с собственным весом.',
    level: 'Средний',
    muscles: ['Ноги'],
    durationMin: 30,
    exercises: [
      { exerciseId: 'squat', sets: 4, reps: 15, unit: 'раз', rest: 60 },
      { exerciseId: 'lunge', sets: 3, reps: 10, unit: 'раз', rest: 60 },
      { exerciseId: 'glute-bridge', sets: 4, reps: 15, unit: 'раз', rest: 45 },
      { exerciseId: 'step-up', sets: 3, reps: 12, unit: 'раз', rest: 60 },
      { exerciseId: 'wall-sit', sets: 3, reps: 40, unit: 'сек', rest: 45 },
      { exerciseId: 'calf-raise', sets: 3, reps: 20, unit: 'раз', rest: 30 },
    ],
  },
  {
    id: 'core',
    name: 'Крепкий кор',
    emoji: '🎯',
    description:
      'Пресс и мышцы-стабилизаторы: планки, скручивания и контрольные упражнения на поясницу.',
    level: 'Начальный',
    muscles: ['Кор'],
    durationMin: 20,
    exercises: [
      { exerciseId: 'plank', sets: 3, reps: 45, unit: 'сек', rest: 45 },
      { exerciseId: 'bicycle', sets: 3, reps: 20, unit: 'раз', rest: 45 },
      { exerciseId: 'dead-bug', sets: 3, reps: 12, unit: 'раз', rest: 45 },
      { exerciseId: 'russian-twist', sets: 3, reps: 20, unit: 'раз', rest: 45 },
      { exerciseId: 'leg-raise', sets: 3, reps: 12, unit: 'раз', rest: 60 },
      { exerciseId: 'side-plank', sets: 2, reps: 25, unit: 'сек', rest: 30 },
    ],
  },
  {
    id: 'cardio',
    name: 'Кардио 20 минут',
    emoji: '🔥',
    description:
      'Интервальная тренировка на жиросжигание: прыжки, горные альпинисты и бёрпи. Никакого инвентаря.',
    level: 'Средний',
    muscles: ['Кардио', 'Всё тело'],
    durationMin: 20,
    exercises: [
      { exerciseId: 'jumping-jacks', sets: 4, reps: 40, unit: 'сек', rest: 20 },
      { exerciseId: 'high-knees', sets: 4, reps: 30, unit: 'сек', rest: 20 },
      { exerciseId: 'mountain-climber', sets: 4, reps: 30, unit: 'сек', rest: 25 },
      { exerciseId: 'squat', sets: 3, reps: 20, unit: 'раз', rest: 40 },
      { exerciseId: 'burpee', sets: 3, reps: 8, unit: 'раз', rest: 45 },
      { exerciseId: 'plank', sets: 3, reps: 40, unit: 'сек', rest: 30 },
    ],
  },
  {
    id: 'back',
    name: 'Спина и осанка',
    emoji: '🧍',
    description:
      'Укрепление разгибателей спины и лопаток — профилактика сутулости и болей в пояснице.',
    level: 'Начальный',
    muscles: ['Спина', 'Кор'],
    durationMin: 25,
    exercises: [
      { exerciseId: 'superman', sets: 4, reps: 12, unit: 'раз', rest: 45 },
      { exerciseId: 'bent-row', sets: 4, reps: 12, unit: 'раз', rest: 60 },
      { exerciseId: 'bird-dog', sets: 3, reps: 10, unit: 'раз', rest: 45 },
      { exerciseId: 'reverse-fly', sets: 3, reps: 15, unit: 'раз', rest: 45 },
      { exerciseId: 'plank', sets: 3, reps: 40, unit: 'сек', rest: 45 },
      { exerciseId: 'glute-bridge', sets: 3, reps: 15, unit: 'раз', rest: 45 },
    ],
  },
  {
    id: 'dumbbell-full',
    name: 'Силовая с гантелями',
    emoji: '🏋️',
    description:
      'Полноценная силовая тренировка, если дома есть гантели или бутылки с водой.',
    level: 'Средний',
    muscles: ['Всё тело'],
    durationMin: 35,
    exercises: [
      { exerciseId: 'overhead-press', sets: 4, reps: 10, unit: 'раз', rest: 75 },
      { exerciseId: 'bent-row', sets: 4, reps: 10, unit: 'раз', rest: 75 },
      { exerciseId: 'squat', sets: 4, reps: 12, unit: 'раз', rest: 75 },
      { exerciseId: 'biceps-curl', sets: 3, reps: 12, unit: 'раз', rest: 60 },
      { exerciseId: 'triceps-extension', sets: 3, reps: 12, unit: 'раз', rest: 60 },
      { exerciseId: 'lateral-raise', sets: 3, reps: 12, unit: 'раз', rest: 45 },
    ],
  },
];

export const templateById = (id: string): WorkoutTemplate | undefined =>
  WORKOUT_TEMPLATES.find((t) => t.id === id);
