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

test("a foto da abertura cresce com a rolagem", async ({ page, isMobile }) => {
  await page.goto("/");
  const photo = page.locator("#inicio .zoom-frame");
  // Fração visível: no celular o recorte em volta da foto some; no computador ela muda de escala
  const size = () =>
    photo.evaluate((element: HTMLElement) => {
      const { clipPath } = getComputedStyle(element);
      return clipPath === "none" ? element.getBoundingClientRect().width / element.offsetWidth : 1 - parseFloat(clipPath.replace("inset(", "").replace("calc(", "")) / 100;
    });
  await page.waitForTimeout(200);
  const before = await size();
  await page.evaluate((mobile) => window.scrollTo({ top: window.innerHeight * (mobile ? 1 : 0.7), behavior: "instant" }), isMobile);
  await expect.poll(size).toBeGreaterThan(before + 0.2);
});

test("no computador, as etapas de uma entrega respondem ao clique", async ({ page, isMobile }) => {
  test.skip(isMobile, "No celular as etapas aparecem todas, em lista");
  await page.goto("/");
  await page.getByRole("button", { name: "Regressão" }).click();
  await expect(page.getByRole("heading", { name: "Eu comparo com a versão atual." })).toBeVisible();
  await expect(page.getByText("Eu entendo o problema.")).toBeHidden();
});

test.describe("navegação do celular", () => {
  test.skip(({ isMobile }) => !isMobile, "Só existe no celular");

  test("o menu leva a cada seção e marca onde a pessoa está", async ({ page }) => {
    await page.goto("/");
    const tabs = page.getByRole("navigation", { name: "Seções" });
    for (const name of ["Projetos", "Trabalho", "Sobre", "Contato", "Início"]) {
      await tabs.getByRole("link", { name }).tap();
      await expect(tabs.locator("[aria-current]")).toHaveText(name);
    }
  });

  test("a linha do tempo leva direto a cada item", async ({ page }) => {
    await page.goto("/#linha");
    const chips = page.getByRole("navigation", { name: "Linha do tempo" });
    for (const [name, id] of [["LBN", "lbn"], ["ETEC", "etec"], ["NormaFlow", "normaflow"]] as const) {
      await chips.getByRole("link", { name }).tap();
      await expect(page.locator(`#${id} .entry-title`)).toBeInViewport();
      await expect(chips.locator("[aria-current]")).toHaveText(name);
    }
  });

  test("os links da abertura só recebem toque depois de aparecer", async ({ page }) => {
    await page.goto("/");
    const email = page.locator("#inicio").getByRole("link", { name: "Enviar e-mail" });
    await expect(email).not.toBeInViewport();
    await page.evaluate(() => window.scrollTo({ top: window.innerHeight * 1.25, behavior: "instant" }));
    await expect(email).toBeInViewport();
    await email.click({ trial: true });
  });

  test("os alvos de toque têm pelo menos 44 px", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const small = await page.locator("a, button").evaluateAll((elements) =>
      elements
        .filter((element) => element instanceof HTMLElement && element.offsetParent && !element.closest(".demo-screen"))
        .filter((element) => element.getBoundingClientRect().height < 44)
        .map((element) => element.textContent),
    );
    expect(small).toEqual([]);
  });
});

test("passa na checagem de acessibilidade", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  // As janelas reproduzem telas reais de outros projetos; aqui vale o que é do portfólio
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).exclude(".demo-screen").analyze();
  expect(violations.map(({ id, nodes }) => ({ id, target: nodes.map((node) => node.target) }))).toEqual([]);
});

test("as fotos mantêm a proporção do recorte", async ({ page, isMobile }) => {
  await page.goto("/");
  const ratioOf = async (alt: RegExp) => {
    const box = await page.getByRole("img", { name: alt }).evaluate((element: HTMLImageElement) => [element.offsetWidth, element.offsetHeight]);
    return (box[0] ?? 0) / (box[1] ?? 1);
  };
  const expected = isMobile ? 4 / 5 : 3 / 2;
  expect(await ratioOf(/monitor cheio de código/)).toBeCloseTo(expected, 1);
  expect(await ratioOf(/crachá do Web Summit Rio/)).toBeCloseTo(expected, 1);
});
