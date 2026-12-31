/** Posição e tamanho, em pixels do palco: esquerda, topo, largura, altura. */
export type Box = readonly [x: number, y: number, width: number, height: number];

export const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

export const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;

/** 0 antes de `start`, 1 depois de `end`, com começo e fim suaves. */
export function ease(start: number, end: number, time: number): number {
  const x = clamp01((time - start) / (end - start));
  return x * x * (3 - 2 * x);
}

/** Vai de 0 a 1 passando um pouco do ponto, como algo que se encaixa. */
export function snap(start: number, end: number, time: number): number {
  const x = clamp01((time - start) / (end - start));
  return x === 0 ? 0 : 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2;
}

export function mixBox(from: Box, to: Box, amount: number): Box {
  return [mix(from[0], to[0], amount), mix(from[1], to[1], amount), mix(from[2], to[2], amount), mix(from[3], to[3], amount)];
}

export const boxStyle = ([left, top, width, height]: Box) => ({ left, top, width, height });

/** Quanto da história já passou, pela posição do trilho em relação à tela. */
export function trackProgress(top: number, trackHeight: number, viewport: number): number {
  return clamp01(-top / Math.max(1, trackHeight - viewport));
}

/** Opacidade da legenda `index` quando a história está no momento `moment`, que anda de 0 até a última. */
export function captionOpacity(index: number, moment: number): number {
  return moment < index ? ease(index - 0.4, index, moment) : 1 - ease(index, index + 0.4, moment);
}

const BRL = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
export const formatAmount = (value: number) => BRL.format(value);
