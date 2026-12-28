import type { DemoId } from "../content/types";
import { LINKS } from "../content/links";
import type { DemoModule } from "./shared/types";

interface DemoInfo {
  /** Endereço mostrado na barra da janela. */
  address: string;
  href: string;
  note: string;
  /** Como usar a janela; antes dele vai "Clique" ou "Toque", conforme o aparelho. */
  action?: string;
  /** Página, estilo e comportamento chegam em arquivos separados, só quando a janela se aproxima da tela. */
  load: () => Promise<DemoModule>;
}

export const DEMOS: Record<DemoId, DemoInfo> = {
  meteora: {
    address: "meteora.normaflowapp.com.br",
    href: LINKS.meteora,
    note: "Dados reais da estação de Sorocaba, registrados em 27/12/2026.",
    action: "nas abas e arraste as horas.",
    load: () => import("./meteora/index"),
  },
  normaflow: {
    address: "pesquisa.normaflowapp.com.br",
    href: LINKS.normaflow,
    note: "Página real, com as 130 respostas recebidas até 27/12/2026.",
    action: "para rolar e abrir os itens.",
    load: () => import("./normaflow/index"),
  },
  dormeaqui: {
    address: "github.com/LeonardoMarques7/ProjetoDormeAqui",
    href: LINKS.dormeaquiCode,
    note: "Tela real do projeto, com os anúncios de exemplo do repositório. Busque uma cidade ou escolha datas.",
    load: () => import("./dormeaqui/index"),
  },
};
