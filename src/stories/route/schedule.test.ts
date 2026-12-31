import { expect, it } from "vitest";
import { routeDone, screenAt, statusAt, STOPS } from "./schedule";

it("o caminhão nunca volta e termina na última parada", () => {
  let before = 0;
  for (let time = 0; time <= 20; time += 0.1) {
    const done = routeDone(time);
    expect(done).toBeGreaterThanOrEqual(before);
    before = done;
  }
  expect(before).toBe(1);
});

it("a foto e a assinatura só acontecem com o caminhão parado na parada certa", () => {
  for (const { at, photo, signature } of STOPS) {
    expect(routeDone(photo)).toBeCloseTo(at);
    expect(routeDone(signature)).toBeCloseTo(at);
  }
});

it("a situação da rota acompanha a tela do celular", () => {
  expect([0, 3, 7, 10, 19].map((time) => [screenAt(time), statusAt(time).label])).toEqual([
    ["ready", "Na doca 2"],
    ["driving", "Em rota"],
    ["camera", "Na parada 1"],
    ["signature", "Na parada 1"],
    ["finished", "Entregue"],
  ]);
});
