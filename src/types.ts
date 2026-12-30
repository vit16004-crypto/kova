export type MuscleGroup =
  | 'Ноги'
  | 'Грудь'
  | 'Спина'
  | 'Плечи'
  | 'Руки'
  | 'Кор'
  | 'Кардио'
  | 'Всё тело';

export type Level = 'Начальный' | 'Средний' | 'Продвинутый';

/** Упражнение из библиотеки */
export interface Exercise {
  id: string;
  name: string;
  emoji: string;
  muscle: MuscleGroup;
  /** Инвентарь: «Собственный вес», «Гантели», «Стул» и т.д. */
  equipment: string;
  level: Level;
  /** Есть ли осевая (ударная/вертикальная) нагрузка на позвоночник */
  axial?: boolean;
  /** Пошаговая техника: как правильно выполнять */
  steps: string[];
  /** Типичные ошибки */
  mistakes: string[];
  /** Дополнительный совет */
  tip?: string;
}

/** Упражнение внутри шаблона тренировки */
export interface WorkoutExercise {
  exerciseId: string;
  sets: number;
  reps: number;
  unit: 'раз' | 'сек';
  /** Отдых после подхода, сек */
  rest: number;
}

/** Готовая тренировка-шаблон */
export interface WorkoutTemplate {
  id: string;
  name: string;
  emoji: string;
  description: string;
  level: Level;
  muscles: MuscleGroup[];
  durationMin: number;
  exercises: WorkoutExercise[];
}

/** Подход в дневнике */
export interface LoggedSet {
  reps: number;
  /** Вес в кг, если использовался */
  weight: number | null;
  /** Отмечен ли подход выполненным во время тренировки */
  done?: boolean;
}

export interface LoggedExercise {
  exerciseId: string;
  sets: LoggedSet[];
}

/** Запись в дневнике тренировок */
export interface WorkoutLog {
  id: string;
  /** ISO-дата начала */
  date: string;
  name: string;
  durationSec: number;
  exercises: LoggedExercise[];
  note?: string;
}

/** Активная (идущая) тренировка */
export interface ActiveSession {
  templateId?: string;
  name: string;
  startedAt: string;
  exercises: LoggedExercise[];
}
