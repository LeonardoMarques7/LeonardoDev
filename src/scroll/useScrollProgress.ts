import { useEffect, type RefObject } from "react";
import { endOfPageProgress, entryProgress } from "./progress";

/**
 * Entrega ao CSS a variável --p (0 a 1) de cada elemento com data-progress.
 * Sem JavaScript ou com movimento reduzido, --p vale 1 e tudo aparece pronto.
 */
export function useScrollProgress(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const page = ref.current;
    if (!page) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const blocks = [...page.querySelectorAll<HTMLElement>("[data-progress]")];
    let frame = 0;

    const update = () => {
      frame = 0;
      page.toggleAttribute("data-live", !calm.matches);
      if (calm.matches) {
        blocks.forEach((block) => block.style.removeProperty("--p"));
        return;
      }
      const viewport = window.innerHeight;
      const end = endOfPageProgress(page.getBoundingClientRect().bottom, viewport);
      // Mede tudo antes de escrever, para o navegador calcular o layout uma vez só
      const values = blocks.map((block) => {
        const { top, height } = block.getBoundingClientRect();
        const pace = block.dataset.progress === "long" ? "long" : "short";
        return Math.max(end, entryProgress({ top, height, pace }, viewport));
      });
      blocks.forEach((block, index) => block.style.setProperty("--p", (values[index] ?? 1).toFixed(4)));
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    calm.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      calm.removeEventListener("change", schedule);
    };
  }, [ref]);
}
