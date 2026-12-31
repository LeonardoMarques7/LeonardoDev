import { ease } from "../timing";

export interface Purchase {
  item: string;
  /** Nome curto, para o celular. */
  short: string;
  supplier: string;
  account: string;
  amount: number;
}

export interface Payment extends Purchase {
  /** Loja que aparece na maquininha. */
  store: string;
  icon: "card" | "document";
  /** Momento, em segundos, em que o celular encosta na maquininha. */
  at: number;
}

// Compras inventadas. As três pagas durante a história, na ordem em que acontecem
export const PAYMENTS: readonly Payment[] = [
  { item: "Peças de reposição", short: "Peças de reposição", supplier: "Autopeças", account: "Manutenção", amount: 860, store: "Autopeças", icon: "card", at: 2.4 },
  { item: "Diesel, semana 2", short: "Diesel, semana 2", supplier: "Posto", account: "Combustível", amount: 950, store: "Posto", icon: "card", at: 10.4 },
  { item: "1ª parcela do contrato", short: "1ª parcela", supplier: "Contrato 03", account: "Locação", amount: 2000, store: "Locação", icon: "document", at: 22 },
];

/** O que já estava na fatura. */
export const EARLIER: readonly Purchase[] = [
  { item: "Diesel, semana 1", short: "Diesel, semana 1", supplier: "Posto", account: "Combustível", amount: 1100 },
  { item: "Revisão do caminhão 5", short: "Revisão", supplier: "Oficina", account: "Manutenção", amount: 1200 },
  { item: "Pneus", short: "Pneus", supplier: "Autopeças", account: "Manutenção", amount: 1980 },
];

/** Quanto uma compra já entrou na fatura, de 0 a 1. */
export const recorded = (payment: Payment, time: number) => ease(payment.at + 3.9, payment.at + 4.7, time);

export function invoiceTotal(time: number): number {
  const before = EARLIER.reduce((sum, { amount }) => sum + amount, 0);
  return PAYMENTS.reduce((sum, payment) => sum + payment.amount * recorded(payment, time), before);
}

/** Ordem das contas quando as compras se juntam. */
const ACCOUNTS = ["Locação", "Manutenção", "Combustível"];

export interface InvoiceLine {
  purchase: Purchase;
  /** Linha da tabela em que a compra está; anda em frações enquanto muda de lugar. */
  row: number;
  opacity: number;
  isNew: boolean;
  /** Acabou de entrar. */
  fresh: boolean;
}

/** A compra mais recente entra em cima e empurra as outras. No fim, com `grouped` em 1, elas se juntam por conta. */
export function invoiceLines(time: number, grouped: number): InvoiceLine[] {
  const all = [...PAYMENTS, ...EARLIER];
  const byAccount = [...all].sort((a, b) => ACCOUNTS.indexOf(a.account) - ACCOUNTS.indexOf(b.account));
  const pushed = (after: number) => PAYMENTS.slice(after).reduce((sum, payment) => sum + recorded(payment, time), 0);

  return all.map((purchase, index) => {
    const payment = PAYMENTS[index];
    const arrival = payment ? pushed(index + 1) : index - PAYMENTS.length + pushed(0);
    return {
      purchase,
      row: arrival + (byAccount.indexOf(purchase) - arrival) * grouped,
      opacity: payment ? ease(payment.at + 4.2, payment.at + 4.5, time) : 1,
      isNew: Boolean(payment),
      fresh: payment !== undefined && time > payment.at + 3.9 && time < payment.at + 7.4,
    };
  });
}

/** Pagamento em cena: troca um pouco antes de o celular chegar. */
export function currentPayment(time: number): { payment: Payment; index: number } {
  const index = Math.max(0, PAYMENTS.findLastIndex(({ at }) => time >= at - 2.3));
  return { payment: PAYMENTS[index] as Payment, index };
}

/** 0 com o balcão em tela cheia, 1 com ele encolhido ao lado da fatura. */
export function shrunk(time: number): number {
  if (time < 7.9) return ease(4.6, 5.7, time);
  if (time < 12) return 1 - ease(8, 9, time);
  if (time < 16.1) return ease(12.6, 13.7, time);
  if (time < 23) return 1 - ease(16.2, 17.2, time);
  return ease(24.2, 25.3, time);
}
