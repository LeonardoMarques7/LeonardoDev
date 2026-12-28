import { useActiveSection } from "../scroll/useActiveSection";

const TABS = [
  { id: "inicio", label: "Início" },
  { id: "linha", label: "Projetos" },
  { id: "trabalho", label: "Trabalho" },
  { id: "sobre", label: "Sobre" },
  { id: "contato", label: "Contato" },
] as const;
const TAB_IDS = TABS.map(({ id }) => id);

/** Menu do celular, embaixo, ao alcance do polegar. */
export function MobileTabs() {
  const active = useActiveSection(TAB_IDS);

  return (
    <nav aria-label="Seções" className="tabs md:hidden">
      {TABS.map(({ id, label }) => (
        <a key={id} href={`#${id}`} aria-current={id === active ? "true" : undefined}>
          {label}
        </a>
      ))}
    </nav>
  );
}
