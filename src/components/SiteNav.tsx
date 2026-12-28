import { PROFILE } from "../content/profile";

const SECTIONS = [
  { label: "Linha", href: "#linha" },
  { label: "Trabalho", href: "#trabalho" },
  { label: "Sobre", href: "#sobre" },
  { label: "Contato", href: "#contato" },
] as const;

export function SiteNav() {
  return (
    <header className="hidden md:block">
      <nav aria-label="Principal" className="shell flex flex-wrap items-center justify-between gap-x-6 py-4">
        <a href="#topo" className="text-link no-underline hover:underline">
          {PROFILE.name}
        </a>
        <ul className="flex gap-[22px]">
          {SECTIONS.map(({ label, href }) => (
            <li key={href}>
              <a href={href} className="text-link no-underline hover:underline">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
