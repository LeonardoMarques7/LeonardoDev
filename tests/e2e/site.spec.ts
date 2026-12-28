import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const DEMOS = ["meteora", "normaflow", "dormeaqui"] as const;

test("o HTML já chega com o conteúdo, antes do JavaScript", async ({ request }) => {
  const html = await (await request.get("/")).text();
  for (const text of ["Leonardo Marques", "Meteora", "Web Summit Rio", "Do pedido à produção", "Vamos conversar."]) expect(html).toContain(text);
});

test("não tem erro no console nem rolagem lateral", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
  await page.goto("/");
  for (const demo of DEMOS) {
    await page.locator(`[data-demo=${demo}]`).scrollIntoViewIfNeeded();
    await expect(page.locator(`[data-demo=${demo}]`)).toHaveAttribute("data-status", "ready");
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test("as janelas só são baixadas quando a pessoa chega perto", async ({ page }) => {
  await page.goto("/");
  const first = page.locator("[data-demo=meteora]");
  await first.evaluate((element) => element.scrollIntoView({ behavior: "instant" }));
  await expect(first).toHaveAttribute("data-status", "ready");
  await expect(page.locator("[data-demo=dormeaqui]")).toHaveAttribute("data-status", "waiting");
});

test("a foto do evento cresce com a rolagem", async ({ page }) => {
  await page.goto("/");
  const photo = page.locator(".zoom-frame");
  const width = async () => (await photo.boundingBox())?.width ?? 0;
  await page.evaluate(() => {
    const top = (document.querySelector(".zoom-frame")?.getBoundingClientRect().top ?? 0) + window.scrollY;
    window.scrollTo({ top: top - window.innerHeight * 0.9, behavior: "instant" });
  });
  await page.waitForTimeout(200);
  const before = await width();
  await page.evaluate(() => window.scrollBy({ top: window.innerHeight * 0.85, behavior: "instant" }));
  await expect.poll(width).toBeGreaterThan(before * 1.2);
});

test("as etapas de uma entrega respondem ao clique", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Regressão" }).click();
  await expect(page.getByRole("heading", { name: "Eu comparo com a versão atual." })).toBeVisible();
  await expect(page.getByText("Eu entendo o problema.")).toBeHidden();
});

test("passa na checagem de acessibilidade", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  // As janelas reproduzem telas reais de outros projetos; aqui vale o que é do portfólio
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).exclude(".demo-screen").analyze();
  expect(violations.map(({ id, nodes }) => ({ id, target: nodes.map((node) => node.target) }))).toEqual([]);
});

test("as fotos mantêm a proporção do recorte", async ({ page }) => {
  await page.goto("/");
  const ratioOf = async (alt: RegExp) => {
    const box = await page.getByRole("img", { name: alt }).evaluate((element: HTMLImageElement) => [element.offsetWidth, element.offsetHeight]);
    return (box[0] ?? 0) / (box[1] ?? 1);
  };
  expect(await ratioOf(/crachá do evento no pescoço/)).toBeCloseTo(4 / 5, 1);
  expect(await ratioOf(/monitor cheio de código/)).toBeCloseTo(1, 1);
});
