import { describe, expect, it } from "vitest";
import { currentPayment, invoiceLines, invoiceTotal } from "./purchases";

const visible = (time: number, grouped = 0) =>
  invoiceLines(time, grouped)
    .filter(({ opacity }) => opacity === 1)
    .sort((a, b) => a.row - b.row);

describe("fatura do cartão", () => {
  it("o total sobe a cada pagamento e bate com as compras que aparecem", () => {
    expect([0, 7.5, 15.5, 30].map(invoiceTotal)).toEqual([4280, 5140, 6090, 8090]);
    for (const time of [0, 7.5, 15.5, 30]) {
      expect(visible(time).reduce((sum, { purchase }) => sum + purchase.amount, 0)).toBe(invoiceTotal(time));
    }
  });

  it("a compra mais nova entra em cima", () => {
    expect(visible(7.5)[0]?.purchase.item).toBe("Peças de reposição");
    expect(visible(15.5)[0]?.purchase.item).toBe("Diesel, semana 2");
    expect(visible(30).map(({ row }) => row)).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it("no fim, as compras da mesma conta ficam juntas", () => {
    expect(visible(30, 1).map(({ purchase }) => purchase.account)).toEqual(["Locação", "Manutenção", "Manutenção", "Manutenção", "Combustível", "Combustível"]);
  });

  it("a loja muda antes de o celular encostar na maquininha", () => {
    expect([0, 9, 21].map((time) => currentPayment(time).payment.store)).toEqual(["Autopeças", "Posto", "Locação"]);
  });
});
