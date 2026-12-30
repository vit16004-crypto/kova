import { useEffect, useState } from 'react';

type P = [number, number];
type Points = Record<string, P>;
/** [откуда, куда, приглушённый (задняя конечность)] */
type Seg = [string, string, boolean?];

interface Scene {
  /** поза «внизу»/«в начале» */
  a: Points;
  /** поза «в верхней точке» */
  b: Points;
  lines: Seg[];
  /** ключ точки головы */
  head: string;
  /** полный цикл, мс */
  cycle?: number;
  /** подъём всей фигуры в позе b (прыжки), px */
  hop?: number;
}

/**
 * Анимированные демонстрации упражнений.
 * Позы заданы координатами суставов, движение — плавная интерполяция между ними.
 */
export const SCENES: Record<string, Scene> = {
  // ── Приседания (вид сбоку) ──
  squat: {
    cycle: 1700,
    a: {
      neck: [108, 74], hip: [108, 116], knee: [108, 150], ankle: [108, 186],
      elbow: [126, 94], hand: [144, 88], head: [108, 60],
      kneeF: [103, 150], ankleF: [103, 186], elbowF: [104, 98], handF: [120, 94],
    },
    b: {
      neck: [114, 116], hip: [98, 150], knee: [132, 162], ankle: [108, 186],
      elbow: [134, 130], hand: [152, 122], head: [120, 102],
      kneeF: [128, 160], ankleF: [103, 186], elbowF: [110, 132], handF: [128, 126],
    },
    lines: [
      ['hip', 'kneeF', true], ['kneeF', 'ankleF', true], ['neck', 'elbowF', true], ['elbowF', 'handF', true],
      ['neck', 'hip'], ['hip', 'knee'], ['knee', 'ankle'], ['neck', 'elbow'], ['elbow', 'hand'],
    ],
    head: 'head',
  },

  // ── Отжимания (вид сбоку) ──
  pushup: {
    cycle: 1900,
    a: {
      neck: [144, 148], hip: [100, 166], knee: [78, 175], ankle: [56, 184],
      elbow: [150, 168], hand: [148, 186], head: [160, 140],
      elbowF: [144, 170], handF: [140, 186], kneeF: [78, 171], ankleF: [56, 178],
    },
    b: {
      neck: [144, 168], hip: [100, 176], knee: [78, 180], ankle: [56, 184],
      elbow: [126, 178], hand: [148, 186], head: [160, 160],
      elbowF: [136, 174], handF: [142, 186], kneeF: [78, 176], ankleF: [56, 180],
    },
    lines: [
      ['hip', 'kneeF', true], ['kneeF', 'ankleF', true], ['neck', 'elbowF', true], ['elbowF', 'handF', true],
      ['neck', 'hip'], ['hip', 'knee'], ['knee', 'ankle'], ['neck', 'elbow'], ['elbow', 'hand'],
    ],
    head: 'head',
  },

  // ── Планка (вид сбоку, лёгкое «дыхание») ──
  plank: {
    cycle: 2400,
    a: {
      neck: [140, 150], hip: [98, 167], knee: [77, 175], ankle: [54, 184],
      elbow: [146, 184], hand: [174, 186], head: [156, 142],
      elbowF: [142, 180], handF: [168, 186], kneeF: [77, 171], ankleF: [54, 178],
    },
    b: {
      neck: [140, 146], hip: [98, 163], knee: [77, 171], ankle: [54, 184],
      elbow: [146, 184], hand: [174, 186], head: [156, 138],
      elbowF: [142, 180], handF: [168, 186], kneeF: [77, 167], ankleF: [54, 182],
    },
    lines: [
      ['hip', 'kneeF', true], ['kneeF', 'ankleF', true], ['neck', 'elbowF', true], ['elbowF', 'handF', true],
      ['neck', 'hip'], ['hip', 'knee'], ['knee', 'ankle'], ['neck', 'elbow'], ['elbow', 'hand'],
    ],
    head: 'head',
  },

  // ── Ягодичный мост (лёжа, голова слева) ──
  'glute-bridge': {
    cycle: 1900,
    a: {
      head: [42, 176], neck: [58, 180], hip: [102, 182], knee: [138, 150], ankle: [146, 186],
      elbow: [80, 186], hand: [104, 186],
      kneeF: [134, 148], ankleF: [142, 186], elbowF: [74, 184], handF: [96, 184],
    },
    b: {
      head: [42, 176], neck: [58, 180], hip: [102, 142], knee: [146, 150], ankle: [146, 186],
      elbow: [80, 186], hand: [104, 186],
      kneeF: [142, 148], ankleF: [142, 186], elbowF: [74, 184], handF: [96, 184],
    },
    lines: [
      ['hip', 'kneeF', true], ['kneeF', 'ankleF', true], ['neck', 'elbowF', true], ['elbowF', 'handF', true],
      ['neck', 'hip'], ['hip', 'knee'], ['knee', 'ankle'], ['neck', 'elbow'], ['elbow', 'hand'],
    ],
    head: 'head',
  },

  // ── Скручивания (лёжа, голова справа) ──
  crunch: {
    cycle: 1800,
    a: {
      head: [152, 172], neck: [136, 180], hip: [96, 184], knee: [142, 150], ankle: [148, 186],
      elbow: [146, 164], hand: [156, 166],
      kneeF: [138, 148], ankleF: [144, 186], elbowF: [140, 162], handF: [150, 164],
    },
    b: {
      head: [144, 152], neck: [128, 160], hip: [96, 184], knee: [142, 150], ankle: [148, 186],
      elbow: [134, 146], hand: [146, 150],
      kneeF: [138, 148], ankleF: [144, 186], elbowF: [128, 144], handF: [140, 148],
    },
    lines: [
      ['hip', 'kneeF', true], ['kneeF', 'ankleF', true], ['neck', 'elbowF', true], ['elbowF', 'handF', true],
      ['neck', 'hip'], ['hip', 'knee'], ['knee', 'ankle'], ['neck', 'elbow'], ['elbow', 'hand'],
    ],
    head: 'head',
  },

  // ── Выпады (вид сбоку) ──
  lunge: {
    cycle: 1800,
    a: {
      neck: [100, 78], hip: [100, 120], head: [100, 64],
      knee: [122, 149], ankle: [118, 186], kneeF: [76, 148], ankleF: [78, 184],
      elbow: [114, 100], hand: [118, 124], elbowF: [86, 100], handF: [82, 124],
    },
    b: {
      neck: [100, 102], hip: [100, 144], head: [100, 88],
      knee: [136, 154], ankle: [118, 186], kneeF: [64, 150], ankleF: [78, 184],
      elbow: [114, 124], hand: [118, 148], elbowF: [86, 124], handF: [84, 148],
    },
    lines: [
      ['hip', 'kneeF', true], ['kneeF', 'ankleF', true], ['neck', 'elbowF', true], ['elbowF', 'handF', true],
      ['neck', 'hip'], ['hip', 'knee'], ['knee', 'ankle'], ['neck', 'elbow'], ['elbow', 'hand'],
    ],
    head: 'head',
  },

  // ── Прыжки «звезда» (вид спереди) ──
  'jumping-jacks': {
    cycle: 1100,
    hop: -12,
    a: {
      neck: [100, 76], hip: [100, 120], head: [100, 62],
      kneeL: [96, 153], ankleL: [92, 186], kneeR: [104, 153], ankleR: [108, 186],
      elbowL: [86, 102], handL: [78, 126], elbowR: [114, 102], handR: [122, 126],
    },
    b: {
      neck: [100, 76], hip: [100, 120], head: [100, 62],
      kneeL: [85, 153], ankleL: [70, 186], kneeR: [115, 153], ankleR: [130, 186],
      elbowL: [78, 84], handL: [66, 54], elbowR: [122, 84], handR: [134, 54],
    },
    lines: [
      ['neck', 'hip'], ['hip', 'kneeL'], ['kneeL', 'ankleL'], ['hip', 'kneeR'], ['kneeR', 'ankleR'],
      ['neck', 'elbowL'], ['elbowL', 'handL'], ['neck', 'elbowR'], ['elbowR', 'handR'],
    ],
    head: 'head',
  },
};

function smooth(x: number): number {
  return x * x * (3 - 2 * x);
}

function useAnimT(cycle: number): number {
  const [t, setT] = useState(0);

  useEffect(() => {
    // режим отладки: ?animT=0..1 фиксирует позу
    const freeze = new URLSearchParams(window.location.search).get('animT');
    if (freeze !== null) {
      setT(Math.min(1, Math.max(0, parseFloat(freeze) || 0)));
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      const phase = ((now - t0) % cycle) / cycle;
      const tri = phase < 0.5 ? phase * 2 : (1 - phase) * 2;
      setT(smooth(tri));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [cycle]);

  return t;
}

export default function ExerciseAnimation({ id }: { id: string }) {
  const scene = SCENES[id];
  const t = useAnimT(scene?.cycle ?? 1700);
  if (!scene) return null;

  const pts: Points = {};
  for (const k of Object.keys(scene.a)) {
    const pa = scene.a[k];
    const pb = scene.b[k] ?? pa;
    pts[k] = [pa[0] + (pb[0] - pa[0]) * t, pa[1] + (pb[1] - pa[1]) * t];
  }
  const hop = (scene.hop ?? 0) * t;
  const head = pts[scene.head];

  return (
    <div className="ex-anim-card">
      <svg
        viewBox="0 0 200 200"
        className="ex-anim"
        role="img"
        aria-label="Анимированная демонстрация упражнения"
      >
        <line className="ground" x1="24" y1="188" x2="176" y2="188" />
        <g transform={`translate(0 ${hop.toFixed(1)})`}>
          {scene.lines.map(([from, to, dim], i) => (
            <line
              key={i}
              className={dim ? 'dim' : undefined}
              x1={pts[from][0]}
              y1={pts[from][1]}
              x2={pts[to][0]}
              y2={pts[to][1]}
            />
          ))}
          <circle cx={head[0]} cy={head[1]} r="10" />
        </g>
      </svg>
      <span className="ex-anim-caption">▶ Демонстрация</span>
    </div>
  );
}
