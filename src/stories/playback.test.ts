import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { playWhileVisible, SceneClock } from "./playback";

let see: (visible: boolean) => void;
let calm = false;

beforeEach(() => {
  vi.useFakeTimers();
  calm = false;
  vi.stubGlobal("matchMedia", () => ({ matches: calm }));
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(notify: (entries: { isIntersecting: boolean }[]) => void) {
        see = (isIntersecting) => notify([{ isIntersecting }]);
      }
      observe() {}
      disconnect() {}
    },
  );
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const start = () => {
  const clock = new SceneClock(10, () => undefined);
  playWhileVisible(document.body, clock, 0.5);
  see(false);
  return clock;
};

describe("cena que toca sozinha", () => {
  it("anda sozinha à vista e para fora dela, sem depender da rolagem", () => {
    const clock = start();
    expect(clock.paused).toBe(true);
    see(true);
    vi.advanceTimersByTime(3000);
    expect(clock.currentTime).toBeGreaterThan(2.5);
    see(false);
    const stopped = clock.currentTime;
    vi.advanceTimersByTime(3000);
    expect(clock.currentTime).toBe(stopped);
    see(true);
    expect(clock.paused).toBe(false);
  });

  it("recomeça quando chega ao fim", () => {
    const clock = start();
    see(true);
    vi.advanceTimersByTime(11_000);
    expect(clock.currentTime).toBeLessThan(3);
  });

  it("respeita quem pausou", () => {
    const clock = start();
    see(true);
    vi.advanceTimersByTime(1000);
    clock.pause();
    see(false);
    see(true);
    expect(clock.paused).toBe(true);
  });

  it("com movimento reduzido, espera a pessoa pedir", () => {
    calm = true;
    const clock = start();
    see(true);
    expect(clock.paused).toBe(true);
  });
});
