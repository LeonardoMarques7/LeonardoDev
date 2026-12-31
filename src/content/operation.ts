import type { StoryText } from "./types";

// As três histórias da LBN. Tudo o que aparece nas cenas é inventado.

export const TELEMETRY_STORY: StoryText = {
  id: "telemetria",
  topic: "LBN Sistemas · Telemetria",
  captions: [
    { title: "Vou atrás antes do chamado", text: "A telemetria mostra como cada máquina está agora." },
    { title: "Uma saiu do normal", text: "O painel aponta qual é e desde quando." },
    { title: "Voltou ao normal", text: "Fica o registro. Conduzi com apoio de IA, e hoje roda em laboratório." },
  ],
  alt: "Tela com seis máquinas. Uma passa de 90% de processador, sobe para o topo da lista e depois volta ao normal.",
  note: "Máquinas e números inventados para esta demonstração.",
};

export const ROUTE_STORY: StoryText = {
  id: "expedicao",
  topic: "LBN Sistemas · Expedição",
  captions: [
    { title: "Penso em quem está na doca", text: "O caminhão só sai com tudo conferido." },
    { title: "O caminhão saiu", text: "O mapa mostra onde ele está, e o celular acompanha." },
    { title: "Na parada, foto e assinatura", text: "O motorista registra a entrega e segue viagem." },
    { title: "Rota concluída", text: "Cada entrega fica registrada. Participei da expedição e do aplicativo do motorista." },
  ],
  alt: "Mapa com um caminhão que faz três entregas. No celular do motorista, cada parada tem a foto da caixa e a assinatura de quem recebeu.",
  note: "Tudo inventado para esta demonstração.",
};

export const INVOICE_STORY: StoryText = {
  id: "fatura",
  topic: "LBN Sistemas · Fatura do cartão",
  captions: [
    { title: "Aproximou, pagou", text: "Uma peça comprada no balcão da autopeças." },
    { title: "O comprovante vira registro", text: "O que saiu impresso também entra no sistema." },
    { title: "Abasteceu, entrou na conta", text: "O diesel do posto cai na mesma fatura." },
    { title: "Assinou, já\u00a0está\u00a0valendo", text: "O contrato é assinado na tela e a primeira parcela sai paga." },
    { title: "Agora dá para ver no que foi gasto", text: "Cada valor aparece na sua conta. Participei da fatura do cartão." },
  ],
  alt: "Três pagamentos por aproximação, na autopeças, no posto e na assinatura de um contrato. Cada um entra na fatura do cartão com o fornecedor e a conta.",
  note: "Tudo inventado para esta demonstração.",
};
