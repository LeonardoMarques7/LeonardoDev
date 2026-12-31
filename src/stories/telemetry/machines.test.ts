import { expect, it } from "vitest";
import { cpuAt, MACHINES, phaseAt, TROUBLED } from "./machines";

it("uma máquina sai do normal e depois volta", () => {
  expect([0, 5, 10].map(phaseAt)).toEqual(["normal", "alert", "recovered"]);
});

it("só a máquina com problema passa de 80% de processador", () => {
  for (let time = 0; time <= 10; time += 0.25) {
    const busy = MACHINES.map((_, index) => index).filter((index) => cpuAt(index, time, 0) > 80);
    expect(busy.every((index) => index === TROUBLED)).toBe(true);
  }
  expect(cpuAt(TROUBLED, 5, 0)).toBeGreaterThan(80);
  expect(cpuAt(TROUBLED, 10, 0)).toBeLessThan(50);
});
