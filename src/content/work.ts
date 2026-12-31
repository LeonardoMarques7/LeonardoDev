import { LINKS } from "./links";
import type { DeliveryStep, TextBlock } from "./types";

export const OTHER_PROJECTS = [
  { name: "Corinthians Page", href: LINKS.corinthians, text: "a história do clube em uma linha do tempo, com React e Tailwind." },
  { name: "WikiLo", href: LINKS.wikiloCode, text: "wikis para artistas independentes brasileiros, com React, Node.js e MongoDB." },
] as const;

export const DELIVERY_STEPS: readonly DeliveryStep[] = [
  { label: "Pedido", title: "Eu entendo o problema.", text: "Recebo o requisito do meu líder e divido em sprints, com contexto e prazo." },
  { label: "Banco", title: "Eu começo pelos dados.", text: "Modelo as tabelas e escrevo a migration de um jeito que possa rodar duas vezes sem estragar nada." },
  { label: "Código", title: "Eu escrevo com teste.", text: "A IA me ajuda a planejar, escrever e revisar mais rápido. Eu leio o código, confiro os testes e decido o que entra." },
  { label: "Revisão", title: "Eu abro o pull request.", text: "Hoje, o CI confere o que mudou em um ambiente igual ao da produção, e o código passa por revisão antes de entrar." },
  { label: "Regressão", title: "Eu comparo com a versão atual.", text: "A versão nova roda em uma cópia fiel da produção. No fim sai um laudo: aprovado ou reprovado." },
  { label: "Produção", title: "Eu preparo o deploy.", text: "Deixo prontos o roteiro e o caminho de volta. Quem autoriza a publicação é uma pessoa." },
];

export const BEYOND_CODE: readonly TextBlock[] = [
  { title: "Eu escuto", text: "Minha pesquisa com estudantes virou proposta na empresa onde trabalho. Hoje ela está em pausa, mas o hábito de ouvir antes de programar ficou." },
  {
    title: "Eu escrevo",
    text: "“Problema pequeno não é problema menor, é problema que você já viu acontecer de perto e consegue resolver agora.”",
    link: { label: "Ler no LinkedIn", href: LINKS.linkedin },
  },
  { title: "Eu apresento", text: "Em junho de 2026 representei a LBN no Web Summit Rio, mostrando os produtos para gente de várias áreas." },
];
