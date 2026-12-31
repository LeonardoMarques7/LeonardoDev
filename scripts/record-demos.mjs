// Grava as demonstrações reais em vídeo, para a versão de celular do site.
// Uso: npm run build && npx vite preview --outDir build/client --port 4199, e em outro terminal:
//      node scripts/record-demos.mjs [meteora normaflow dormeaqui telemetria expedicao fatura]
// Precisa do ffmpeg. O relógio da página é simulado, então o vídeo sai igual em qualquer máquina.
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const SITE = process.env.SITE_URL ?? "http://localhost:4199/";
const OUTPUT = new URL("../src/videos/", import.meta.url).pathname;
const SIZE = { width: 390, height: 590 };
// As cenas da LBN são desenhadas neste tamanho em pé (src/stories/Story.tsx)
const SCENE_SIZE = { width: 350, height: 510 };
const FPS = 30;

/** Cada passo: o segundo em que acontece e o que faz na página. */
const SCRIPTS = {
  meteora: {
    seconds: 15,
    steps: [
      [5, (screen) => screen.querySelector("[data-tab=activities]").click()],
      [9, (screen) => screen.querySelector("[data-tab=history]").click()],
      [12.5, (screen) => screen.querySelector("[data-tab=now]").click()],
    ],
  },
  normaflow: { seconds: 16.5, steps: [] },
  dormeaqui: { seconds: 12, steps: [], glides: [[5, 8, 620], [9.5, 11, 0]] },
  // Uma volta inteira de cada cena, para o vídeo recomeçar sem salto: duração / velocidade + pausa
  telemetria: { seconds: 10 / 0.7 + 2.2, scene: true },
  expedicao: { seconds: 20 / 0.85 + 2.2, scene: true },
  fatura: { seconds: 30 / 0.9 + 2.2, scene: true },
};

async function record(browser, id) {
  const { seconds, steps = [], glides = [], scene = false } = SCRIPTS[id];
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2, timezoneId: "America/Sao_Paulo", locale: "pt-BR" });
  const page = await context.newPage();
  await page.clock.install({ time: new Date("2026-12-27T15:00:00-03:00") });
  await page.goto(SITE);
  await page.clock.pauseAt(new Date("2026-12-27T15:00:30-03:00"));
  // Tira a janela da página e a coloca sozinha na tela, em tamanho de celular
  await page.evaluate(({ demoId, scene }) => {
    if (scene) {
      const stage = document.querySelector(`[data-story=${demoId}]`);
      stage.style.cssText = "position:fixed;inset:0;z-index:999";
      document.body.append(stage);
      document.body.style.overflow = "hidden";
      return;
    }
    const demo = document.querySelector(`[data-demo=${demoId}]`);
    demo.style.cssText = "position:fixed;inset:0;z-index:999;display:block";
    demo.querySelector(".demo-screen").style.cssText = "height:100%";
    demo.querySelector(".demo-note").style.display = "none";
    document.body.append(demo);
    document.body.style.overflow = "hidden";
  }, { demoId: id, scene });
  await page.setViewportSize(scene ? SCENE_SIZE : SIZE);
  if (scene) await page.evaluate(async (storyId) => {
    const images = [...document.querySelectorAll(`[data-story=${storyId}] img`)];
    images.forEach((image) => (image.loading = "eager"));
    await Promise.all(images.map((image) => image.decode()));
  }, id);
  else await page.locator(`[data-demo=${id}][data-status=ready]`).waitFor();
  await page.evaluate(() => document.fonts.ready);

  const file = `${OUTPUT}${id}.mp4`;
  const encoder = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-vf", `scale=${scene ? 700 : 720}:-2:flags=lanczos,format=yuv420p`, "-c:v", "libx264", "-preset", "slow", "-crf", "27", "-movflags", "+faststart", "-an", file], { stdio: ["pipe", "inherit", "inherit"] });

  for (let frame = 0; frame < seconds * FPS; frame += 1) {
    const time = frame / FPS;
    for (const [at, action] of steps) {
      if (Math.round(at * FPS) === frame) await page.locator(`[data-demo=${id}] .demo-screen`).evaluate(action);
    }
    const glide = glides.find(([from, to]) => time >= from && time <= to);
    await page.clock.runFor(1000 / FPS);
    await page.evaluate(
      ({ step, progress, end }) => {
        // Transições e animações de CSS seguem o relógio real; aqui elas avançam quadro a quadro
        for (const animation of document.getAnimations()) {
          if (animation.playState === "running") animation.pause();
          const next = (animation.currentTime ?? 0) + step;
          if (next >= animation.effect.getComputedTiming().endTime) animation.finish();
          else animation.currentTime = next;
        }
        if (progress === null) return;
        const target = document.body.lastElementChild.querySelector("[data-scroll]");
        target.dataset.from ??= String(target.scrollTop);
        const from = Number(target.dataset.from);
        const eased = progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
        target.scrollTop = from + ((end ? from + end : 0) - from) * eased;
        if (progress > 0.99) delete target.dataset.from;
      },
      { step: 1000 / FPS, progress: glide ? (time - glide[0]) / (glide[1] - glide[0]) : null, end: glide?.[2] ?? 0 },
    );
    const image = await page.screenshot({ type: "jpeg", quality: 95 });
    if (!encoder.stdin.write(image)) await once(encoder.stdin, "drain");
  }
  encoder.stdin.end();
  await once(encoder, "close");
  // Imagem que aparece antes de o vídeo tocar
  await once(spawn("ffmpeg", ["-y", "-loglevel", "error", "-i", file, "-frames:v", "1", "-c:v", "libwebp", "-quality", "80", file.replace(".mp4", ".webp")], { stdio: "inherit" }), "close");
  await context.close();
  console.log(file);
}

await mkdir(OUTPUT, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROME });
const requested = process.argv.slice(2);
await Promise.all((requested.length ? requested : Object.keys(SCRIPTS)).map((id) => record(browser, id)));
await browser.close();
