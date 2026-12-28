import { find, findAll, withAssets } from "../shared/dom";
import type { DemoModule } from "../shared/types";
import html from "./markup.html?raw";
import "@fontsource/poppins/latin-300.css";
import "@fontsource/poppins/latin-400.css";
import "@fontsource/poppins/latin-500.css";
import "@fontsource/poppins/latin-600.css";
import "@fontsource/poppins/latin-700.css";
import "@fontsource/poppins/latin-800.css";
import "./style.css";

const assets = import.meta.glob<string>("./assets/*.webp", { eager: true, query: "?url", import: "default" });
export const markup = withAssets(html, assets);

const REVEALED = ".n_reveal, .n_bars, .n_waffle, .n_bigword, .n_split, .n_who-list";

export const start: DemoModule["start"] = (stage) => {
  const { scroll, screen } = stage;
  const nav = find(screen, "nav");
  const answerButton = find(screen, "[data-fab]");
  const menu = find(screen, '[data-i="mmenu"]');
  const burger = find(screen, '[data-i="burger"]');
  stage.scrollOffset = 64;

  const setMenu = (open: boolean) => {
    menu.classList.toggle("n_open", open);
    burger.classList.toggle("n_x", open);
    burger.setAttribute("aria-expanded", String(open));
  };
  setMenu(false);
  stage.onNavigate = () => setMenu(false);
  burger.addEventListener("click", () => setMenu(!menu.classList.contains("n_open")));
  scroll.addEventListener(
    "scroll",
    () => {
      nav.classList.toggle("n_scrolled", scroll.scrollTop > 20);
      answerButton.classList.toggle("n_show", scroll.scrollTop > 300);
    },
    { passive: true },
  );
  setUpAccordion(scroll);

  const revealed = findAll(scroll, REVEALED);
  const segments = findAll(scroll, ".n_seg").map((element) => ({ element, width: element.style.width }));
  const counted = new WeakSet<HTMLElement>();

  const countUp = (element: HTMLElement) => {
    const total = Number(element.dataset.target);
    const suffix = element.dataset.suffix ?? "";
    const startedAt = performance.now();
    const tick = (now: number) => {
      const time = Math.min(1, (now - startedAt) / 1300);
      const running = time < 1 && stage.animated;
      element.textContent = (running ? Math.round(total * (1 - (1 - time) ** 4)) : total) + suffix;
      if (running) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const reveal = (element: HTMLElement) => {
    element.classList.add("n_in");
    findAll(element, ".n_fill").forEach((fill, index) => {
      fill.style.transitionDelay = `${index * 60}ms`;
      fill.style.width = `${fill.dataset.w}%`;
    });
    if (element.classList.contains("n_waffle")) findAll(element, ":scope > *").forEach((dot, index) => (dot.style.transitionDelay = `${index * 9}ms`));
    if (element.classList.contains("n_bigword")) findAll(element, ".n_ch").forEach((letter, index) => (letter.style.transitionDelay = `${index * 28}ms`));
    if (element.classList.contains("n_split")) segments.forEach(({ element: segment, width }) => (segment.style.width = width));
    if (element.classList.contains("n_reveal")) {
      findAll(element, "[data-count]").forEach((number) => {
        if (counted.has(number)) return;
        counted.add(number);
        countUp(number);
      });
    }
  };

  return {
    prepare() {
      revealed.forEach((element) => {
        element.classList.remove("n_in");
        findAll(element, ".n_fill").forEach((fill) => (fill.style.width = "0%"));
      });
      segments.forEach(({ element }, index) => (element.style.width = index ? "100%" : "0%"));
    },
    settle: () => revealed.forEach(reveal),
    open() {
      const observer = new IntersectionObserver(
        (entries) =>
          entries.forEach(({ isIntersecting, target }) => {
            if (!isIntersecting || !(target instanceof HTMLElement)) return;
            observer.unobserve(target);
            reveal(target);
          }),
        { root: scroll, threshold: 0.12 },
      );
      revealed.forEach((element) => observer.observe(element));
      stage.onDispose(() => observer.disconnect());
      void stage.tour([".n_stats", '[data-i="dor"]', '[data-i="barsDor"]', null]);
    },
  };
};

function setUpAccordion(root: HTMLElement) {
  const items = findAll(root, ".n_acc-item");
  const setOpen = (item: HTMLElement, open: boolean) => {
    const body = find(item, ".n_acc-body");
    const fill = item.querySelector<HTMLElement>(".n_mini-fill");
    item.classList.toggle("n_open", open);
    body.style.maxHeight = open ? `${body.scrollHeight}px` : "";
    find(item, ".n_acc-head").setAttribute("aria-expanded", String(open));
    if (fill) fill.style.width = open ? `${fill.dataset.w}%` : "";
  };
  items.forEach((item) => {
    setOpen(item, false);
    find(item, ".n_acc-head").addEventListener("click", () => {
      const willOpen = !item.classList.contains("n_open");
      items.forEach((other) => setOpen(other, other === item && willOpen));
    });
  });
}
