import type { StoryText } from "./types";

// As três cenas da LBN. Tudo o que aparece nelas é inventado.

export const TELEMETRY_STORY: StoryText = {
  id: "telemetria",
  label: "Telemetria",
  title: "Vou atrás antes do chamado",
  text: "A telemetria mostra como cada máquina está agora. Conduzi com apoio de IA, e hoje roda em laboratório.",
  steps: ["Seis máquinas, todas bem.", "Uma saiu do normal. O painel aponta qual é e desde quando.", "Voltou ao normal, e fica o registro."],
  alt: "Tela com seis máquinas. Uma passa de 90% de processador, sobe para o topo da lista e depois volta ao normal.",
  note: "Máquinas e números inventados para esta demonstração.",
};

export const ROUTE_STORY: StoryText = {
  id: "expedicao",
  label: "Expedição",
  title: "Penso em quem está na doca",
  text: "O caminhão só sai com tudo conferido. Participei da expedição e do aplicativo do motorista.",
  steps: ["O motorista inicia a rota.", "O mapa mostra onde ele está, e o celular acompanha.", "Em cada parada, foto e assinatura.", "Rota concluída, com cada entrega registrada."],
  alt: "Mapa com um caminhão que faz três entregas. No celular do motorista, cada parada tem a foto da caixa e a assinatura de quem recebeu.",
  note: "Tudo inventado para esta demonstração.",
};

export const INVOICE_STORY: StoryText = {
  id: "fatura",
  label: "Fatura do cartão",
  title: "Agora dá para ver no que foi gasto",
  text: "Cada compra no cartão aparece na sua conta. Participei da fatura do cartão.",
  steps: ["Aproximou, pagou.", "O que saiu impresso também entra no sistema.", "Abasteceu, entrou na mesma fatura.", "Assinou o contrato, e a primeira parcela sai paga.", "Cada valor na sua conta."],
  alt: "Três pagamentos por aproximação, na autopeças, no posto e na assinatura de um contrato. Cada um entra na fatura do cartão com o fornecedor e a conta.",
  note: "Tudo inventado para esta demonstração.",
};
