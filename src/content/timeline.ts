import { LINKS } from "./links";
import type { TimelineEntry } from "./types";

// Do mais novo para o mais antigo
export const TIMELINE: readonly TimelineEntry[] = [
  {
    kind: "project",
    date: "2026-10",
    month: "out",
    year: "2026",
    title: "Meteora",
    text: "Meu projeto atual, em grupo na UNIP. Um coletor em Java busca a previsão, grava no MySQL, e o relógio mostra as 24 horas do dia.",
    stack: "Java, Spring Boot, MySQL",
    links: [
      { label: "Abrir o Meteora", href: LINKS.meteora },
      { label: "Ver código", href: LINKS.meteoraCode },
    ],
    demo: "meteora",
    tone: "brand",
  },
  {
    kind: "project",
    date: "2026-07",
    month: "jul",
    year: "2026",
    title: "NormaFlow",
    text: "Nasceu dos trabalhos da faculdade. Antes do produto veio a pesquisa: 130 estudantes responderam, e 85% contaram uma dor concreta.",
    stack: "React, Node.js, PostgreSQL",
    links: [{ label: "Ler a pesquisa", href: LINKS.normaflow }],
    demo: "normaflow",
    tone: "mist",
  },
  {
    kind: "event",
    date: "2026-06",
    month: "jun",
    year: "2026",
    title: "Web Summit Rio",
    text: "Minha primeira viagem a trabalho. Senti aquele frio na barriga e passei os dias falando dos nossos produtos com gente que eu nunca tinha visto.",
    caption: "Esta é a entrada do evento. Fiquei nervoso, nem tudo saiu perfeito, e cada conversa me ensinou alguma coisa.",
  },
  {
    kind: "project",
    date: "2026-05",
    month: "mai",
    year: "2026",
    title: "LBN Sistemas",
    text: "Comecei como Engenheiro de Software (estágio). Tirei do papel o contrato de sublocação. Agora cuido da telemetria: a tela que mostra uma máquina em apuros antes de alguém reclamar.",
    links: [],
    tone: "navy",
  },
  {
    kind: "project",
    date: "2025-08",
    month: "ago",
    year: "2025",
    title: "DormeAqui",
    text: "Hospedagem da busca ao pagamento, com Stripe e Mercado Pago. O PostgreSQL recusa duas reservas nas mesmas datas.",
    stack: "React, Node.js, PostgreSQL",
    links: [{ label: "Ver código", href: LINKS.dormeaquiCode }],
    demo: "dormeaqui",
    tone: "sky",
  },
];
