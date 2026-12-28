export interface MeteoraClock {
  mostrar(visible: boolean): void;
  caber(): void;
  passar(): void;
  fim(): void;
}

export interface MeteoraReadings {
  agora: { date: string; clock: number; minute: number };
  inicio: string;
  horas: number[][];
}

export function criar(root: HTMLElement, readings: MeteoraReadings, iconUrl: (name: string) => string, calm: MediaQueryList): MeteoraClock;
