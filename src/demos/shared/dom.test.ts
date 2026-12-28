import { expect, it } from "vitest";
import { find, withAssets } from "./dom";

it("troca o marcador pelo endereço da imagem", () => {
  expect(withAssets('<img src="@@da1.webp">', { "./assets/da1.webp": "/assets/da1-x.webp" })).toBe('<img src="/assets/da1-x.webp">');
});

it("avisa quando falta uma imagem ou um elemento", () => {
  expect(() => withAssets("@@sumiu.svg", {})).toThrow("sumiu.svg");
  expect(() => find(document, "#nao-existe")).toThrow("#nao-existe");
});
