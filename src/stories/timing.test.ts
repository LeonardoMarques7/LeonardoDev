import { describe, expect, it } from "vitest";
import { captionOpacity, ease, formatAmount, trackProgress } from "./timing";

describe("tempo das histórias", () => {
  it("vai do começo ao fim do trilho sem passar dos limites", () => {
    expect(trackProgress(300, 3000, 1000)).toBe(0);
    expect(trackProgress(-1000, 3000, 1000)).toBe(0.5);
    expect(trackProgress(-5000, 3000, 1000)).toBe(1);
  });

  it("suaviza entre 0 e 1", () => {
    expect([ease(1, 3, 0), ease(1, 3, 2), ease(1, 3, 9)]).toEqual([0, 0.5, 1]);
  });

  it("nunca mostra duas legendas ao mesmo tempo", () => {
    for (let moment = 0; moment <= 3; moment += 0.05) {
      const shown = [0, 1, 2, 3].filter((index) => captionOpacity(index, moment) > 0);
      expect(shown.length).toBeLessThanOrEqual(1);
    }
    expect(captionOpacity(3, 3)).toBe(1);
  });

  it("escreve valores em português", () => {
    expect(formatAmount(8090)).toBe("8.090");
  });
});
