import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const DEMOS = ["meteora", "normaflow", "dormeaqui"] as const;

test("o HTML já chega com o conteúdo, antes do JavaScript", async ({ request }) => {
  const html = await (await request.get("/")).text();
  for (const text of ["Leonardo Marques", "Meteora", "Web Summit Rio", "Do pedido à produção", "Vou atrás antes do chamado", "Penso em quem está na doca", "Agora dá para ver no que foi gasto", "Vamos conversar."]) expect(html).toContain(text);
});

test("não tem erro no console nem rolagem lateral", async ({ page, isMobile }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
  await page.goto("/");
  for (const demo of DEMOS) {
    const target = page.locator(isMobile ? `[data-video=${demo}]` : `[data-demo=${demo}]`);
    await target.scrollIntoViewIfNeeded();
    if (!isMobile) await expect(target).toHaveAttribute("data-status", "ready");
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test("abre sem erro mesmo com o comentário que o Netlify põe no head", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("/", async (route) => {
    const response = await route.fetch();
    const html = await response.text();
    const changed = html.replace('<meta charSet="utf-8"/>', '$&\n<!-- This site is hosted on Netlify.\n     Netlify hosting facts for this site. -->');
    expect(changed).not.toBe(html);
    await route.fulfill({ response, body: changed });
  });
  await page.goto("/");
  await expect(page.locator("[data-live]")).toBeAttached();
  expect(errors).toEqual([]);
});

test("as janelas só são baixadas quando a pessoa chega perto", async ({ page, isMobile }) => {
  test.skip(isMobile, "No celular, os projetos aparecem em vídeo");
  await page.goto("/");
  const first = page.locator("[data-demo=meteora]");
  await first.evaluate((element) => element.scrollIntoView({ behavior: "instant" }));
  await expect(first).toHaveAttribute("data-status", "ready");
  await expect(page.locator("[data-demo=dormeaqui]")).toHaveAttribute("data-status", "waiting");
});

test("no computador, as cenas da LBN tocam sozinhas, sem rolar, e dá para pausar", async ({ page, isMobile }) => {
  test.skip(isMobile, "No celular, as cenas aparecem em vídeo");
  await page.goto("/");
  const screen = page.locator("[data-story=telemetria]");
  await screen.evaluate((element) => element.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(screen).toContainText("1 para olhar", { timeout: 9000 });

  const pause = page.getByRole("button", { name: "Pausar animação" });
  await pause.click();
  await expect(pause).toBeHidden();
  const stopped = await screen.innerHTML();
  await page.waitForTimeout(400);
  expect(await screen.innerHTML()).toBe(stopped);
});

test("no celular, as cenas da LBN tocam em vídeo", async ({ page, isMobile }) => {
  test.skip(!isMobile, "No computador, as cenas são desenhadas na página");
  await page.goto("/");
  for (const id of ["telemetria", "expedicao", "fatura"]) {
    const scene = page.locator(`[data-video=${id}]`);
    await scene.evaluate((element) => element.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect.poll(() => scene.locator("video").evaluate((video: HTMLVideoElement) => video.currentTime)).toBeGreaterThan(0.3);
    await expect(page.locator(`[data-story=${id}]`)).toBeHidden();
  }
});

test("a foto da abertura cresce com a rolagem", async ({ page }) => {
  await page.goto("/");
  const width = () => page.locator("#inicio .zoom-frame").evaluate((element: HTMLElement) => element.getBoundingClientRect().width / element.offsetWidth);
  await expect.poll(width).toBeLessThan(0.97);
  await page.evaluate(() => window.scrollTo({ top: window.innerHeight, behavior: "instant" }));
  await expect.poll(width).toBeGreaterThan(0.99);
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

  test("o menu abre, leva a cada seção e fecha", async ({ page }) => {
    await page.goto("/");
    const menu = page.getByRole("navigation", { name: "Menu" });
    const link = (name: string) => menu.getByRole("link", { name });
    await expect(link("Projetos")).toBeHidden();
    for (const name of ["Projetos", "Trabalho", "Sobre", "Contato", "Início"]) {
      await menu.getByRole("button", { name: "Menu" }).tap();
      await link(name).tap();
      await expect(link(name)).toBeHidden();
      await expect(menu.locator("[aria-current]")).toHaveText(name);
    }
  });

  test("o menu leva direto a um item da linha do tempo e fecha com toque fora", async ({ page }) => {
    await page.goto("/");
    const menu = page.getByRole("navigation", { name: "Menu" });
    for (const [name, id] of [["LBN", "lbn"], ["ETEC", "etec"], ["NormaFlow", "normaflow"]] as const) {
      await menu.getByRole("button", { name: "Menu" }).tap();
      await menu.getByRole("link", { name }).tap();
      await expect(page.locator(`#${id} .entry-title`)).toBeInViewport();
    }
    await menu.getByRole("button", { name: "Menu" }).tap();
    await expect(menu.getByRole("link", { name: "LBN" })).toBeVisible();
    await page.touchscreen.tap(200, 820);
    await expect(menu.getByRole("link", { name: "LBN" })).toBeHidden();
  });

  test("o projeto toca em vídeo, e arrastar em cima dele rola a página", async ({ page }) => {
    await page.goto("/");
    const demo = page.locator("[data-video=normaflow]");
    await demo.evaluate((element) => element.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect.poll(() => demo.locator("video").evaluate((video: HTMLVideoElement) => video.currentTime)).toBeGreaterThan(0.3);
    expect(await page.locator("[data-demo=normaflow]").getAttribute("data-status")).toBe("waiting");

    const before = await page.evaluate(() => window.scrollY);
    const client = await page.context().newCDPSession(page);
    const touch = (type: "touchStart" | "touchMove" | "touchEnd", y?: number) => client.send("Input.dispatchTouchEvent", { type, touchPoints: y === undefined ? [] : [{ x: 195, y }] });
    await touch("touchStart", 500);
    for (let y = 480; y >= 200; y -= 20) await touch("touchMove", y);
    await touch("touchEnd");
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(before + 200);

    await demo.evaluate((element) => element.scrollIntoView({ block: "center", behavior: "instant" }));
    await page.locator("#normaflow").getByRole("button", { name: "Pausar vídeo" }).tap();
    expect(await demo.locator("video").evaluate((video: HTMLVideoElement) => video.paused)).toBe(true);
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

test("a foto do Web Summit aparece inteira no celular", async ({ page, isMobile }) => {
  await page.goto("/");
  const box = await page.getByRole("img", { name: /três colegas/ }).evaluate((element: HTMLElement) => element.offsetWidth / element.offsetHeight);
  expect(box).toBeCloseTo(isMobile ? 5 / 4 : 3 / 2, 1);
});
