import { clamp01, ease } from "../timing";

export interface Machine {
  name: string;
  place: string;
  cpu: number;
  memory: number;
  disk: number;
}

// Máquinas inventadas
export const MACHINES: readonly Machine[] = [
  { name: "api-01", place: "Produção", cpu: 23, memory: 54, disk: 41 },
  { name: "banco-01", place: "Produção", cpu: 38, memory: 61, disk: 63 },
  { name: "site-01", place: "Produção", cpu: 12, memory: 37, disk: 52 },
  { name: "fila-01", place: "Produção", cpu: 31, memory: 46, disk: 28 },
  { name: "agenda-01", place: "Laboratório", cpu: 27, memory: 58, disk: 57 },
  { name: "teste-01", place: "Laboratório", cpu: 16, memory: 49, disk: 68 },
];

/** A máquina que sai do normal. */
export const TROUBLED = 4;

export type Phase = "normal" | "alert" | "recovered";

/** Quanto a máquina com problema está fora do normal, de 0 a 1. */
const trouble = (time: number) => ease(2.1, 3, time) * (1 - ease(6.5, 7.7, time));

export function phaseAt(time: number): Phase {
  if (time > 6.8) return "recovered";
  return trouble(time) > 0.8 ? "alert" : "normal";
}

/** Uso do processador, em %, com uma oscilação pequena que `drift` faz andar. */
export function cpuAt(index: number, time: number, drift: number): number {
  const base = MACHINES[index]?.cpu ?? 0;
  const k = time / 10 + drift;
  const noise = 3 * Math.sin(k * 19 + index * 2) + 2.2 * Math.sin(k * 43 + index) + 1.4 * Math.sin(k * 87 + index * 3);
  const high = index === TROUBLED ? trouble(time) : 0;
  return 100 * clamp01(((base + noise) * (1 - high) + (91 + noise * 0.55) * high) / 100);
}
