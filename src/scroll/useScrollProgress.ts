import { useEffect, type RefObject } from "react";
import { endOfPageProgress, entryProgress, sceneProgress } from "./progress";

/**
 * Entrega ao CSS a posição da rolagem, de 0 a 1:
 * --p em data-progress (quanto o bloco já entrou) e --q em data-scene (quanto da cena já passou).
 * Sem JavaScript ou com movimento reduzido, tudo aparece pronto.
 */
export function useScrollProgress(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const page = ref.current;
    if (!page) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const blocks = [...page.querySelectorAll<HTMLElement>("[data-progress]")];
    const scenes = [...page.querySelectorAll<HTMLElement>("[data-scene]")];
    let frame = 0;

    const update = () => {
      frame = 0;
      page.toggleAttribute("data-live", !calm.matches);
      if (calm.matches) {
        blocks.forEach((block) => block.style.removeProperty("--p"));
        scenes.forEach((scene) => scene.style.removeProperty("--q"));
        return;
      }
      const viewport = window.innerHeight;
      const end = endOfPageProgress(page.getBoundingClientRect().bottom, viewport);
      // Mede tudo antes de escrever, para o navegador calcular o layout uma vez só
      const entries = blocks.map((block) => {
        const { top, height } = block.getBoundingClientRect();
        const pace = block.dataset.progress === "long" ? "long" : "short";
        return Math.max(end, entryProgress({ top, height, pace }, viewport));
      });
      const positions = scenes.map((scene) => sceneProgress(scene.getBoundingClientRect(), viewport));
      blocks.forEach((block, index) => block.style.setProperty("--p", (entries[index] ?? 1).toFixed(4)));
      scenes.forEach((scene, index) => scene.style.setProperty("--q", (positions[index] ?? 0).toFixed(4)));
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
