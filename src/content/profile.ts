import { LINKS } from "./links";
import type { TextBlock, TextLink } from "./types";

export const SITE_URL = "https://leonardomdev.netlify.app";

export const PROFILE = {
  name: "Leonardo Marques",
  role: "Engenheiro de Software Full Stack",
  bio: "Engenheiro de Software Full Stack, foco em backend. Moro em Sorocaba e curso Ciência da Computação na UNIP.",
  portraitCaption: "Eu, no Rio, em junho de 2026.",
} as const;

export const CONTACTS: readonly TextLink[] = [
  { label: "Enviar e-mail", href: LINKS.email },
  { label: "LinkedIn", href: LINKS.linkedin },
  { label: "GitHub", href: LINKS.github },
];

export const ABOUT_STATEMENT =
  "Já engavetei três projetos. O problema não era o código. Faltou ouvir quem ia usar. Hoje eu começo pela conversa e só depois abro o editor.";

export const ABOUT_BLOCKS: readonly TextBlock[] = [
  {
    title: "De onde eu venho",
    text: "Sou de Sorocaba. Comecei no técnico da ETEC em 2022, hoje curso Ciência da Computação na UNIP e faço estágio em Engenharia de Software na LBN Sistemas.",
  },
  {
    title: "Como eu trabalho",
    text: "Antes da primeira linha, respondo três perguntas: quem vai usar, que problema essa pessoa tem e se eu consigo entregar com o tempo que tenho.",
  },
  {
    title: "O que eu faço melhor",
    text: "Meu foco é o backend: regras de negócio, banco de dados e APIs. A infraestrutura é a minha segunda força, do Docker ao CI. Também faço a tela, porque é nela que a pessoa percebe se funcionou.",
  },
];

export const SKILLS: readonly TextBlock[] = [
  { title: "Backend", text: "Node.js, Java com Spring Boot, PHP" },
  { title: "Banco", text: "PostgreSQL, MySQL, MongoDB" },
  { title: "Frontend", text: "React, TypeScript, Tailwind" },
  { title: "Infra e entrega", text: "Docker, GitHub Actions, testes de regressão" },
];
