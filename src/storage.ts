import { useEffect, useState } from 'react';
import type { ActiveSession, LoggedExercise, WorkoutLog } from './types';

const LOGS_KEY = 'kova.logs.v1';
const SESSION_KEY = 'kova.activeSession.v1';
const NO_AXIAL_KEY = 'kova.noAxial.v1';

// ── Дневник тренировок ─────────────────────────────────────

export function loadLogs(): WorkoutLog[] {
  try {
    const raw = localStorage.getItem(LOGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as WorkoutLog[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveLogs(logs: WorkoutLog[]): void {
  localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
}

export function addLog(log: WorkoutLog): WorkoutLog[] {
  const logs = [...loadLogs(), log].sort((a, b) => b.date.localeCompare(a.date));
  saveLogs(logs);
  return logs;
}

export function removeLog(id: string): WorkoutLog[] {
  const logs = loadLogs().filter((l) => l.id !== id);
  saveLogs(logs);
  return logs;
}

/** Хук синхронного состояния списка записей */
export function useLogs(): [WorkoutLog[], (updater: (logs: WorkoutLog[]) => WorkoutLog[]) => void] {
  const [logs, setLogs] = useState<WorkoutLog[]>(loadLogs);
  const update = (updater: (prev: WorkoutLog[]) => WorkoutLog[]) => {
    setLogs((prev) => {
      const next = updater(prev);
      saveLogs(next);
      return next;
    });
  };
  return [logs, update];
}

// ── Активная тренировка (переживает переключение вкладок) ──

let activeSession: ActiveSession | null = readStoredSession();
const sessionListeners = new Set<() => void>();

function readStoredSession(): ActiveSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as ActiveSession) : null;
  } catch {
    return null;
  }
}

function emitSession() {
  sessionStorage.setItem(SESSION_KEY, activeSession ? JSON.stringify(activeSession) : '');
  sessionListeners.forEach((fn) => fn());
}

export function getSession(): ActiveSession | null {
  return activeSession;
}

export function setSession(session: ActiveSession | null): void {
  activeSession = session;
  emitSession();
}

export function updateSession(updater: (prev: ActiveSession) => ActiveSession): void {
  if (!activeSession) return;
  activeSession = updater(activeSession);
  emitSession();
}

export function useSession(): ActiveSession | null {
  const [session, setLocal] = useState<ActiveSession | null>(activeSession);
  useEffect(() => {
    const listener = () => setLocal(activeSession);
    sessionListeners.add(listener);
    listener();
    return () => {
      sessionListeners.delete(listener);
    };
  }, []);
  return session;
}

// ── Настройка «без осевой нагрузки» ─────────────────────────

function readNoAxial(): boolean {
  const raw = localStorage.getItem(NO_AXIAL_KEY);
  // по умолчанию включено
  return raw === null ? true : raw === '1';
}

let noAxial = readNoAxial();
const noAxialListeners = new Set<() => void>();

export function getNoAxial(): boolean {
  return noAxial;
}

export function setNoAxial(value: boolean): void {
  noAxial = value;
  localStorage.setItem(NO_AXIAL_KEY, value ? '1' : '0');
  noAxialListeners.forEach((fn) => fn());
}

export function useNoAxial(): [boolean, (v: boolean) => void] {
  const [value, setLocal] = useState(noAxial);
  useEffect(() => {
    const listener = () => setLocal(noAxial);
    noAxialListeners.add(listener);
    listener();
    return () => {
      noAxialListeners.delete(listener);
    };
  }, []);
  return [value, setNoAxial];
}

// ── Утилиты ────────────────────────────────────────────────

export function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}

export function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  if (m === 0) return `${s} сек`;
  return s === 0 ? `${m} мин` : `${m} мин ${s} сек`;
}

/** Неделя (понедельник) как YYYY-MM-DD */
export function weekKey(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const day = (d.getDay() + 6) % 7;
  const monday = new Date(d);
  monday.setDate(d.getDate() - day);
  return monday.toISOString().slice(0, 10);
}

/** Уникальные упражнения с хотя бы одной записью */
export function usedExerciseIds(logs: WorkoutLog[]): string[] {
  const ids = new Set<string>();
  logs.forEach((log) => log.exercises.forEach((ex) => ids.add(ex.exerciseId)));
  return [...ids];
}

export type { LoggedExercise };
