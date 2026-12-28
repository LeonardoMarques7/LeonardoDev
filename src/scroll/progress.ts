export type ScrollPace = "short" | "long";

export interface BlockPosition {
  top: number;
  height: number;
  pace: ScrollPace;
}

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

/** Quanto um bloco já entrou na tela: 0 ainda não apareceu, 1 terminou de entrar. */
export function entryProgress({ top, height, pace }: BlockPosition, viewport: number): number {
  const distance = pace === "long" ? viewport * 0.45 + height * 0.6 : viewport * 0.42;
  return clamp01((viewport * 0.96 - top) / distance);
}

/** No fim da página não há mais o que rolar, então o último bloco precisa terminar de entrar. */
export function endOfPageProgress(pageBottom: number, viewport: number): number {
  return clamp01(1 - (pageBottom - viewport) / (viewport * 0.2));
}

/** Quanto já foi percorrido de uma cena mais alta que a tela: 0 no começo, 1 quando o fim dela chega. */
export function sceneProgress({ top, height }: { top: number; height: number }, viewport: number): number {
  return clamp01(-top / Math.max(1, height - viewport));
}

/** Índice da última seção que já passou da linha de leitura, um pouco acima do meio da tela. */
export function activeIndex(tops: readonly number[], viewport: number): number {
  return Math.max(
    0,
    tops.findLastIndex((top) => top < viewport * 0.45),
  );
}
