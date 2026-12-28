import { expect, test, type Page } from "@playwright/test";

async function openDemo(page: Page, id: string) {
  await page.goto("/");
  const demo = page.locator(`[data-demo=${id}]`);
  await demo.evaluate((element) => element.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(demo).toHaveAttribute("data-status", "ready");
  return demo;
}

test("Meteora: troca de aba", async ({ page }) => {
  const demo = await openDemo(page, "meteora");
  await expect(demo.locator("[data-text=moment]")).toContainText("h00");
  await demo.locator("[data-tab=activities]").click();
  await expect(demo.locator("[data-text=activityTitle]")).toBeVisible();
  await demo.locator("[data-tab=history]").click();
  await expect(demo.locator("[data-text=historyTitle]")).toContainText("nos últimos 7 dias");
});

test("NormaFlow: menu e perguntas abrem", async ({ page, isMobile }) => {
  const demo = await openDemo(page, "normaflow");
  // Na janela estreita do celular, a página usa o menu recolhido
  if (isMobile) await demo.locator("[data-i=burger]").click();
  await demo.locator(isMobile ? "[data-i=mmenu] [data-ir=pedido]" : "nav [data-ir=pedido]").first().click();
  const question = demo.locator(".n_acc-head").first();
  await question.click();
  await expect(question).toHaveAttribute("aria-expanded", "true");
});

test("DormeAqui: busca por cidade, datas e hóspedes", async ({ page }) => {
  const demo = await openDemo(page, "dormeaqui");
  await demo.locator(".demo-screen").click({ position: { x: 20, y: 30 } });
  const city = demo.locator("[data-cidade]");
  await city.fill("");
  await demo.locator("[data-quando]").click();
  await demo.locator('[data-mv="1"]').click();
  await demo.getByRole("button", { name: /^10 de/ }).click();
  await demo.getByRole("button", { name: /^14 de/ }).click();
  await expect(demo.locator("[data-quando]")).toContainText(/10\/\d\d - 14\/\d\d/);
  await city.fill("campos do jordao");
  await city.press("Enter");
  await expect(demo.locator("[data-tit]")).toHaveText("Resultados da pesquisa (3)");
  await city.fill("Lisboa");
  await city.press("Enter");
  await expect(demo.locator("[data-vazio]")).toBeVisible();
  await demo.locator("[data-limpar]").click();
  await expect(demo.locator("[data-tit]")).toHaveText("Todas as acomodações");
});
