import { find } from "./dom";
import type { DemoHooks, DemoModule } from "./types";

const VISIBILITY_STEPS = Array.from({ length: 21 }, (_, index) => index / 20);

/** Palco de uma demonstração: rolagem interna, visibilidade, passeio automático e limpeza. */
export class DemoStage {
  readonly frame: HTMLElement;
  readonly screen: HTMLElement;
  readonly calm = matchMedia("(prefers-reduced-motion: reduce)");
  /** Espaço reservado no topo para menus fixos. */
  scrollOffset = 0;
  visible = false;
  opened = false;
  /** A pessoa já interagiu, então a apresentação automática para. */
  touched = false;
  onNavigate?: () => void;

  private readonly scroller: HTMLElement | null;
  private readonly cleanups: (() => void)[] = [];
  private hooks: DemoHooks = {};

  constructor(frame: HTMLElement) {
    this.frame = frame;
    this.screen = find(frame, ".demo-screen");
    this.scroller = this.screen.querySelector<HTMLElement>("[data-scroll]");
  }

  get scroll(): HTMLElement {
    if (!this.scroller) throw new Error("Esta demonstração não tem área de rolagem");
    return this.scroller;
  }

  /** Pode animar agora? */
  get animated() {
    return !this.calm.matches;
  }

  run(start: DemoModule["start"]) {
    if (this.scroller) this.setUpScroll(this.scroller);
    this.hooks = start(this);
    if (this.animated) this.hooks.prepare?.();
    this.on(this.calm, "change", () => {
      if (this.calm.matches) this.hooks.settle?.();
    });
    const observer = new IntersectionObserver(([entry]) => entry && this.updateVisibility(entry), { threshold: VISIBILITY_STEPS });
    observer.observe(this.frame);
    this.onDispose(() => observer.disconnect());
  }

  dispose() {
    this.hooks.setVisible?.(false);
    this.visible = false;
    this.cleanups.splice(0).forEach((cleanup) => cleanup());
  }

  onDispose(cleanup: () => void) {
    this.cleanups.push(cleanup);
  }

  /** Ouve um evento de fora do palco e deixa de ouvir quando ele é desmontado. */
  on(target: EventTarget, type: string, listener: (event: Event) => void, options?: AddEventListenerOptions) {
    target.addEventListener(type, listener, options);
    this.onDispose(() => target.removeEventListener(type, listener, options));
  }

  after(delay: number, action: () => void) {
    const timer = setTimeout(action, delay);
    this.onDispose(() => clearTimeout(timer));
  }

  every(delay: number, action: (stop: () => void) => void) {
    const stop = () => clearInterval(timer);
    const timer = setInterval(() => action(stop), delay);
    this.onDispose(stop);
  }

  onResize(action: () => void) {
    const observer = new ResizeObserver(action);
    observer.observe(this.screen);
    this.onDispose(() => observer.disconnect());
  }

  /** A janela pode estar reduzida por transform; converte pixels da tela em pixels da página. */
  get scale() {
    return this.screen.offsetHeight / (this.screen.getBoundingClientRect().height || 1);
  }

  offsetOf(element: Element) {
    return (element.getBoundingClientRect().top - this.scroll.getBoundingClientRect().top) * this.scale + this.scroll.scrollTop;
  }

  scrollTo(top: number) {
    this.scroll.scrollTo({ top: Math.max(0, top), behavior: this.animated ? "smooth" : "auto" });
  }

  /** Passeio curto pela página quando ela aparece; qualquer toque interrompe. null volta ao topo. */
  async tour(stops: readonly (string | null)[]) {
    if (!this.animated) return;
    await this.wait(1800);
    for (const stop of stops) {
      const target = stop ? this.scroll.querySelector(stop) : null;
      const limit = this.scroll.scrollHeight - this.scroll.clientHeight;
      await this.glideTo(target ? Math.min(this.offsetOf(target) - this.scrollOffset, limit) : 0);
      if (this.touched || !this.animated) return;
      await this.wait(2100);
    }
  }

  private wait(delay: number) {
    return new Promise<void>((resolve) => this.after(delay, resolve));
  }

  private glideTo(end: number) {
    const start = this.scroll.scrollTop;
    const duration = Math.min(2600, 900 + Math.abs(end - start) * 0.7);
    const startedAt = performance.now();
    return new Promise<void>((resolve) => {
      const move = (now: number) => {
        if (this.touched || !this.animated) return resolve();
        const time = Math.min(1, (now - startedAt) / duration);
        const eased = time < 0.5 ? 4 * time ** 3 : 1 - (-2 * time + 2) ** 3 / 2;
        this.scroll.scrollTop = start + (end - start) * eased;
        if (time < 1) requestAnimationFrame(move);
        else resolve();
      };
      requestAnimationFrame(move);
    });
  }

  private updateVisibility({ isIntersecting, intersectionRect, boundingClientRect }: IntersectionObserverEntry) {
    if (this.visible !== isIntersecting) {
      this.visible = isIntersecting;
      this.hooks.setVisible?.(isIntersecting);
    }
    const enough = Math.min(boundingClientRect.height, window.innerHeight) * 0.45;
    if (this.opened || !isIntersecting || intersectionRect.height < enough) return;
    this.opened = true;
    if (this.animated) this.hooks.open?.();
    else this.hooks.settle?.();
  }

  /** A página de dentro só rola depois de um clique, para não prender quem está descendo o portfólio. */
  private setUpScroll(scroller: HTMLElement) {
    const { frame } = this;
    const setActive = (active: boolean) => {
      frame.toggleAttribute("data-on", active);
      if (active) this.touched = true;
    };
    this.on(frame, "pointerdown", () => setActive(true));
    this.on(frame, "focusin", () => {
      if (frame.querySelector(":focus-visible")) setActive(true);
    });
    this.on(frame, "pointerleave", (event) => {
      if (event instanceof PointerEvent && event.pointerType === "mouse") setActive(false);
    });
    this.on(document, "pointerdown", ({ target }) => {
      if (target instanceof Node && !frame.contains(target)) setActive(false);
    });
    // Elementos que o projeto original trata como botão, mas não são <button>
    this.on(frame, "keydown", (event) => {
      if (!(event instanceof KeyboardEvent) || !(event.target instanceof HTMLElement)) return;
      const actsAsControl = ["link", "button", "option"].includes(event.target.getAttribute("role") ?? "");
      if ((event.key === "Enter" || event.key === " ") && actsAsControl && !event.target.hasAttribute("href")) {
        event.preventDefault();
        event.target.click();
      }
    });
    this.on(frame, "click", (event) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-ir]") : null;
      if (!link) return;
      event.preventDefault();
      const id = link.dataset.ir ?? "";
      const target = scroller.querySelector(`[data-i="${CSS.escape(id)}"]`);
      this.scrollTo(target && !["topo", "top"].includes(id) ? this.offsetOf(target) - this.scrollOffset : 0);
      this.onNavigate?.();
    });
  }
}
