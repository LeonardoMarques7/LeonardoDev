import type { DemoStage } from "./DemoStage";

export interface DemoHooks {
  /** A janela entrou ou saiu da tela. */
  setVisible?(visible: boolean): void;
  /** Estado inicial da animação de entrada, antes de a janela aparecer. */
  prepare?(): void;
  /** Primeira vez que a janela está bem visível: começa a apresentação. */
  open?(): void;
  /** Pula a animação e mostra o resultado final. */
  settle?(): void;
}

export interface DemoModule {
  /** HTML da página real, extraído do projeto no momento em que a demonstração foi montada. */
  markup: string;
  start: (stage: DemoStage) => DemoHooks;
}
