import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { trackProgress } from "./timing";

function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      const media = matchMedia(query);
      media.addEventListener("change", notify);
      return () => media.removeEventListener("change", notify);
    },
    () => matchMedia(query).matches,
    () => false,
  );
}

/** Tempo que a animação leva para alcançar a rolagem, em milissegundos. */
const SMOOTHING = 90;

/**
 * Liga uma história à rolagem: o trilho é alto, o painel fica preso na tela
 * e o progresso vai de 0 a 1 enquanto a pessoa passa por ele.
 */
export function useStory() {
  const track = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const [size, setSize] = useState({ width: 1280, height: 800 });
  const phone = useMediaQuery("(max-width: 760px)");
  const calm = useMediaQuery("(prefers-reduced-motion: reduce)");

  useEffect(() => {
    if (!panel.current) return;
    const observer = new ResizeObserver(([entry]) => {
      // Medida com a borda e o respiro, porque a conta do palco parte da altura inteira do painel
      const box = entry?.borderBoxSize[0];
      if (box) setSize({ width: box.inlineSize, height: box.blockSize });
    });
    observer.observe(panel.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!track.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry?.isIntersecting ?? false));
    observer.observe(track.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = track.current;
    if (!visible || !element) return;
    let frame = 0;
    let last = 0;
    let shown: number | undefined;

    const step = (now: number) => {
      const { top, height } = element.getBoundingClientRect();
      const target = trackProgress(top, height, panel.current?.offsetHeight ?? window.innerHeight);
      const elapsed = last ? now - last : 0;
      const next = calm || shown === undefined ? target : shown + (target - shown) * (1 - Math.exp(-elapsed / SMOOTHING));
      const settled = Math.abs(target - next) < 0.0004;
      shown = settled ? target : next;
      setProgress(shown);
      last = settled ? 0 : now;
      // Parada, a história não gasta quadros: volta na próxima rolagem
      frame = settled ? 0 : requestAnimationFrame(step);
    };
    const wake = () => {
      frame ||= requestAnimationFrame(step);
    };
    wake();
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
    };
  }, [visible, calm]);

  return { track, panel, progress, visible, size, phone, calm };
}
