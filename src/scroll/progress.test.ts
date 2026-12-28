import { describe, expect, it } from "vitest";
import { activeIndex, endOfPageProgress, entryProgress, sceneProgress } from "./progress";

describe("entryProgress", () => {
  it("vai de 0, abaixo da tela, a 1 conforme o bloco sobe", () => {
    const at = (top: number) => entryProgress({ top, height: 400, pace: "short" }, 1000);
    expect(at(1200)).toBe(0);
    expect(at(750)).toBeCloseTo(0.5);
    expect(at(100)).toBe(1);
  });

  it("no ritmo longo, demora mais em blocos mais altos", () => {
    const at = (height: number) => entryProgress({ top: 500, height, pace: "long" }, 1000);
    expect(at(900)).toBeLessThan(at(300));
  });
});

describe("endOfPageProgress", () => {
  it("completa a entrada quando a página acaba", () => {
    expect(endOfPageProgress(1000, 1000)).toBe(1);
    expect(endOfPageProgress(3000, 1000)).toBe(0);
  });
});

describe("sceneProgress", () => {
  it("percorre a cena enquanto ela está presa na tela", () => {
    const at = (top: number) => sceneProgress({ top, height: 2000 }, 1000);
    expect(at(300)).toBe(0);
    expect(at(-500)).toBeCloseTo(0.5);
    expect(at(-1400)).toBe(1);
  });

  it("não divide por zero quando a cena cabe na tela", () => {
    expect(sceneProgress({ top: 0, height: 800 }, 1000)).toBeCloseTo(0);
  });
});

describe("activeIndex", () => {
  it("marca a última seção que passou da linha de leitura", () => {
    expect(activeIndex([-900, 100, 700], 1000)).toBe(1);
  });

  it("fica na primeira antes de qualquer seção chegar", () => {
    expect(activeIndex([600, 1600], 1000)).toBe(0);
  });
});
