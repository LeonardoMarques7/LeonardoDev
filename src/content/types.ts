export interface TextLink {
  label: string;
  href: string;
}

export type DemoId = "meteora" | "normaflow" | "dormeaqui";

export interface Milestone {
  /** Mês no formato AAAA-MM, usado no atributo dateTime. */
  date: string;
  month: string;
  year: string;
  title: string;
  text: string;
}

export interface ProjectEntry extends Milestone {
  kind: "project";
  stack?: string;
  links: readonly TextLink[];
  /** Janela interativa; sem ela, o bloco fica só com texto. */
  demo?: DemoId;
  tone: "brand" | "mist" | "navy" | "sky";
}

export interface EventEntry extends Milestone {
  kind: "event";
  caption: string;
}

export type TimelineEntry = ProjectEntry | EventEntry;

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
