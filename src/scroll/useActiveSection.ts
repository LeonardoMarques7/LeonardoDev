import { useEffect, useState } from "react";
import { activeIndex } from "./progress";

/** Diz em qual das seções, na ordem da página, a pessoa está. A lista precisa ser constante. */
export function useActiveSection(ids: readonly string[]): string | undefined {
  const [active, setActive] = useState(ids[0]);

  useEffect(() => {
    const sections = ids.map((id) => document.getElementById(id));
    let frame = 0;
    const update = () => {
      frame = 0;
      const tops = sections.map((section) => section?.getBoundingClientRect().top ?? Infinity);
      // A última seção pode ser curta demais para chegar à linha de leitura
      const atPageEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      setActive(atPageEnd ? ids.at(-1) : ids[activeIndex(tops, window.innerHeight)]);
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [ids]);

  return active;
}
