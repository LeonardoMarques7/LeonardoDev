import { useEffect, useRef } from "react";
import { TIMELINE } from "../content/timeline";
import { useActiveSection } from "../scroll/useActiveSection";

const ENTRY_IDS = TIMELINE.map(({ id }) => id);

/** Linha do tempo do celular: fica no topo durante os projetos e leva direto a cada um. */
export function TimelineChips() {
  const active = useActiveSection(ENTRY_IDS);
  const strip = useRef<HTMLDivElement>(null);

  // Mantém o item atual à vista, sem mexer na rolagem da página
  useEffect(() => {
    const element = strip.current;
    const chip = element?.querySelector<HTMLElement>("[aria-current]");
    if (!element || !chip) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollTo({ left: chip.offsetLeft - (element.clientWidth - chip.offsetWidth) / 2, behavior: calm ? "auto" : "smooth" });
  }, [active]);

  return (
    <nav aria-label="Linha do tempo" className="chips md:hidden">
      <div ref={strip} className="chips-strip">
        {TIMELINE.map(({ id, title, shortTitle }) => (
          <a key={id} href={`#${id}`} aria-current={id === active ? "true" : undefined}>
            {shortTitle ?? title}
          </a>
        ))}
      </div>
    </nav>
  );
}
