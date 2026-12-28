export interface TextLink {
  label: string;
  href: string;
}

export type DemoId = "meteora" | "normaflow" | "dormeaqui";

export interface Milestone {
  /** Âncora do item na página. */
  id: string;
  /** Data no formato AAAA-MM ou AAAA, usada no atributo dateTime. */
  date: string;
  /** Data como aparece na página. */
  when: string;
  title: string;
  /** Nome curto, para a linha do tempo do celular. */
  shortTitle?: string;
  text: string;
}

export interface ProjectEntry extends Milestone {
  kind: "project";
  stack?: string;
  links: readonly TextLink[];
  /** Janela interativa; sem ela, o item fica só com texto. */
  demo?: DemoId;
}

export interface EventEntry extends Milestone {
  kind: "event";
  caption: string;
}

export interface StudyEntry extends Milestone {
  kind: "study";
}

export type TimelineEntry = ProjectEntry | EventEntry | StudyEntry;

export interface TextBlock {
  title: string;
  text: string;
  link?: TextLink;
}

export interface DeliveryStep {
  label: string;
  title: string;
  text: string;
}
