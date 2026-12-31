/** O que um vídeo e uma cena desenhada têm em comum para tocar sozinhos. */
export interface Player {
  readonly paused: boolean;
  readonly currentTime: number;
  play: () => Promise<void>;
  pause: () => void;
}

/**
 * Toca só enquanto está à vista e começa quando a pessoa chega.
 * Se ela pausou, continua pausado. Com movimento reduzido, só toca se ela pedir.
 */
export function playWhileVisible(element: Element, player: Player, threshold: number): () => void {
  let pausedByScroll = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  let started = false;
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry?.isIntersecting) {
        started = true;
        // O aparelho pode recusar, como no modo de pouca energia; aí fica a imagem e o botão
        if (pausedByScroll) player.play().catch(() => undefined);
      } else if (!player.paused) {
        pausedByScroll = true;
        player.pause();
      } else if (started && player.currentTime > 0) {
        pausedByScroll = false;
      }
    },
    { threshold },
  );
  observer.observe(element);
  return () => observer.disconnect();
}

/** Primeiro instante que aparece: a cena já entrou por completo. */
export const FIRST_MOMENT = 0.4;

/** Relógio de uma cena, em segundos, que recomeça quando chega ao fim. */
export class SceneClock implements Player {
  currentTime = FIRST_MOMENT;
  private frame = 0;
  private last = 0;

  constructor(
    private readonly total: number,
    private readonly onChange: (time: number, playing: boolean) => void,
  ) {}

  get paused() {
    return this.frame === 0;
  }

  play = () => {
    if (this.paused) {
      this.last = 0;
      this.frame = requestAnimationFrame(this.step);
      this.onChange(this.currentTime, true);
    }
    return Promise.resolve();
  };

  pause = () => {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.onChange(this.currentTime, false);
  };

  private step = (now: number) => {
    // Se a aba dormiu, continua de onde estava em vez de saltar
    const elapsed = this.last ? Math.min(100, now - this.last) / 1000 : 0;
    this.last = now;
    this.currentTime = (this.currentTime + elapsed) % this.total;
    this.frame = requestAnimationFrame(this.step);
    this.onChange(this.currentTime, true);
  };
}
