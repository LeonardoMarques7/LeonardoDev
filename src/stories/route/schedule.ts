import { ease, mix } from "../timing";

export interface Stop {
  name: string;
  /** Parte da rota em que a parada fica, de 0 a 1. */
  at: number;
  /** Momentos, em segundos, em que a foto e a assinatura ficam prontas. */
  photo: number;
  signature: number;
}

export const STOPS: readonly Stop[] = [
  { name: "Primeira parada", at: 0.325, photo: 7.4, signature: 11.2 },
  { name: "Segunda parada", at: 0.66, photo: 14.9, signature: 15.25 },
  { name: "Terceira parada", at: 1, photo: 17.75, signature: 18.1 },
];

/** Toques do motorista, em segundos. */
export const TAPS = { start: 1.7, photo: 7.3, confirm: 11.1, resume: 12.3 };

const DOCK = 0.05;
const LEGS = [
  { start: 2.2, end: 5.2, from: DOCK, to: 0.325 },
  { start: 12.6, end: 14.5, from: 0.325, to: 0.66 },
  { start: 15.7, end: 17.4, from: 0.66, to: 1 },
];

/** Quanto da rota o caminhão já fez, de 0 a 1. */
export function routeDone(time: number): number {
  const leg = LEGS.findLast(({ start }) => time >= start);
  return leg ? mix(leg.from, leg.to, ease(leg.start, leg.end, time)) : DOCK;
}

export type PhoneScreen = "ready" | "driving" | "arrived" | "camera" | "signature" | "resume" | "proof" | "finished";

const SCREENS: readonly (readonly [start: number, screen: PhoneScreen])[] = [
  [0, "ready"],
  [2.1, "driving"],
  [5.2, "arrived"],
  [5.9, "camera"],
  [8.6, "signature"],
  [11.4, "resume"],
  [12.6, "driving"],
  [14.5, "proof"],
  [15.7, "driving"],
  [17.4, "proof"],
  [18.7, "finished"],
];

export function screenAt(time: number): PhoneScreen {
  return SCREENS.findLast(([start]) => time >= start)?.[1] ?? "ready";
}

/** Parada mais recente em que o caminhão está ou esteve: 0, 1 ou 2. */
export const currentStop = (time: number) => (time < 13 ? 0 : time < 16 ? 1 : 2);

/** Próxima parada enquanto o caminhão anda. */
export const nextStop = (time: number) => (time < 5.9 ? 0 : time < 14.8 ? 1 : 2);

export interface RouteStatus {
  label: string;
  tone: "warn" | "info" | "good";
}

export function statusAt(time: number): RouteStatus {
  const screen = screenAt(time);
  if (screen === "ready") return { label: "Na doca 2", tone: "warn" };
  if (screen === "finished") return { label: "Entregue", tone: "good" };
  if (screen === "driving") return { label: "Em rota", tone: "info" };
  return { label: `Na parada ${currentStop(time) + 1}`, tone: "warn" };
}

/** Clarão da foto. */
export const flashAt = (time: number) => (time > TAPS.photo && time < 8 ? 1 - ease(TAPS.photo + 0.06, TAPS.photo + 0.5, time) : 0);
