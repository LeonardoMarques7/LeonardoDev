import { useEffect, useRef, useState } from "react";
import { TIMELINE } from "../content/timeline";
import { useActiveSection } from "../scroll/useActiveSection";

const SECTIONS = [
  { id: "inicio", label: "Início" },
  { id: "linha", label: "Projetos" },
  { id: "trabalho", label: "Trabalho" },
  { id: "sobre", label: "Sobre" },
  { id: "contato", label: "Contato" },
] as const;
const SECTION_IDS = SECTIONS.map(({ id }) => id);

/** Menu do celular: um botão no alto que abre um painel, como a escolha de cidade do Meteora. */
export function MobileMenu() {
  const active = useActiveSection(SECTION_IDS);
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const closeOutside = ({ target }: PointerEvent) => {
      if (target instanceof Node && !menu.current?.contains(target)) setOpen(false);
    };
    const closeOnEscape = ({ key }: KeyboardEvent) => {
      if (key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <nav ref={menu} aria-label="Menu" className="menu md:hidden" data-open={open || undefined}>
      <button ref={button} type="button" className="menu-button" aria-expanded={open} aria-controls="menu-panel" onClick={() => setOpen(!open)}>
        <span className="menu-icon" aria-hidden="true" />
        {open ? "Fechar" : "Menu"}
      </button>
      <div id="menu-panel" className="menu-panel">
        <ul>
          {SECTIONS.map(({ id, label }) => (
            <li key={id}>
              <a href={`#${id}`} aria-current={id === active ? "true" : undefined} onClick={close}>
                {label}
              </a>
            </li>
          ))}
        </ul>
        <p className="menu-title">Linha do tempo</p>
        <ul>
          {TIMELINE.map(({ id, title, shortTitle, when }) => (
            <li key={id}>
              <a href={`#${id}`} onClick={close}>
                {shortTitle ?? title}
                <small>{when}</small>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
