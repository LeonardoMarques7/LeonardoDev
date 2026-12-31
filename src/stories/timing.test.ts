import { describe, expect, it } from "vitest";
import { ease, formatAmount, sceneOpacity, stepAt } from "./timing";

describe("tempo das cenas", () => {
  it("suaviza entre 0 e 1", () => {
    expect([ease(1, 3, 0), ease(1, 3, 2), ease(1, 3, 9)]).toEqual([0, 0.5, 1]);
  });

  it("a legenda acompanha o momento da cena", () => {
    expect([0, 2.3, 2.4, 9].map((time) => stepAt([0, 2.4, 6.8], time))).toEqual([0, 0, 1, 2]);
  });

  it("a cena some no fim e volta no começo", () => {
    expect([0, 0.4, 5, 10].map((clock) => sceneOpacity(clock, 10))).toEqual([0, 1, 1, 0]);
  });

  it("escreve valores em português", () => {
    expect(formatAmount(8090)).toBe("8.090");
  });
});
