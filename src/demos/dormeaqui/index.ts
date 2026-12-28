import { find, findAll, withAssets } from "../shared/dom";
import type { DemoModule } from "../shared/types";
import html from "./markup.html?raw";
import { EMPTY_SEARCH, isActive, matches, MONTHS, pickDate, plural, shortDate, type SearchFilters } from "./search";
import "./style.css";

const assets = import.meta.glob<string>("./assets/*.webp", { eager: true, query: "?url", import: "default" });
export const markup = withAssets(html, assets);

const PRESENTATION_CITY = "Campos do Jordão";

export const start: DemoModule["start"] = (stage) => {
  const { scroll, screen } = stage;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  /** O que está nos campos e o que a última busca aplicou. */
  let draft: SearchFilters = { ...EMPTY_SEARCH };
  let applied: SearchFilters = { ...EMPTY_SEARCH };
  let monthOffset = 0;
  let scrollWhenOpened = 0;

  const city = find<HTMLInputElement>(screen, "[data-cidade]");
  const dateButton = find(screen, "[data-quando]");
  const calendar = find(screen, "[data-cal]");
  const clearCity = find(screen, '[aria-label="Limpar destino"]');
  const clearFilters = find(screen, '[aria-label="Limpar filtros"]');
  const badges = find(screen, "[data-badges]");
  const badgeModel = find(badges, ":scope > *").cloneNode(true) as HTMLElement;
  const summary = find(screen, "[data-cont]");
  const heading = find(screen, "[data-tit]");
  const logo = find(screen, "[data-logo]");
  const tagline = find(screen, "[data-sub]");
  const cards = [...find(screen, "[data-grade]").children].filter((card) => card instanceof HTMLElement);
  const countFields = (["guests", "rooms"] as const).map((key) => {
    const label = key === "guests" ? "Quem?" : "Quartos?";
    return { key, input: find<HTMLInputElement>(screen, `[data-lista="${label}"]`), options: find(screen, `[data-op="${label}"]`) };
  });
  const popovers = [calendar, ...countFields.map(({ options }) => options)];

  const closePopovers = () => popovers.forEach((popover) => (popover.hidden = true));

  // Abre embaixo do campo; sem espaço, abre em cima, como no site
  const togglePopover = (popover: HTMLElement, anchor: HTMLElement) => {
    const wasClosed = popover.hidden;
    closePopovers();
    if (!wasClosed) return;
    scrollWhenOpened = scroll.scrollTop;
    popover.hidden = false;
    Object.assign(popover.style, { position: "absolute", zIndex: "60", margin: "0" });
    const { scale } = stage;
    const area = screen.getBoundingClientRect();
    const box = anchor.getBoundingClientRect();
    const { offsetWidth: width, offsetHeight: height } = popover;
    const below = (box.bottom - area.top) * scale + 8;
    const above = (box.top - area.top) * scale - 8 - height;
    const fallback = above > 8 ? above : screen.clientHeight - height - 8;
    const center = (box.left + box.width / 2 - area.left) * scale - width / 2;
    popover.style.left = `${Math.max(8, Math.min(screen.clientWidth - width - 8, center))}px`;
    popover.style.top = `${Math.max(8, below + height < screen.clientHeight - 8 ? below : fallback)}px`;
  };

  const renderFields = () => {
    const { checkIn, checkOut, guests, rooms } = draft;
    find(dateButton, "span").textContent = checkIn && checkOut ? `${shortDate(checkIn)} - ${shortDate(checkOut)}` : "Quando?";
    countFields.forEach(({ key, input }) => {
      const [singular, many] = key === "guests" ? ["hóspede", "hóspedes"] : ["quarto", "quartos"];
      input.value = draft[key] ? plural(draft[key], singular ?? "", many ?? "") : "";
    });
    clearCity.hidden = !city.value;
    clearFilters.hidden = !(city.value || checkIn || guests || rooms);
  };

  const renderCalendar = () => {
    const first = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
    const lastDay = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    const monthName = MONTHS[first.getMonth()] ?? "";
    find(calendar, "[data-mes]").textContent = `${monthName} ${first.getFullYear()}`;
    const blanks = Array.from({ length: first.getDay() }, () => {
      const blank = document.createElement("div");
      blank.className = "dia";
      return blank;
    });
    const days = Array.from({ length: lastDay }, (_, index) => {
      const day = new Date(first.getFullYear(), first.getMonth(), index + 1);
      const button = document.createElement("button");
      const chosen = [draft.checkIn, draft.checkOut].some((date) => date?.getTime() === day.getTime());
      const between = draft.checkIn && draft.checkOut && day > draft.checkIn && day < draft.checkOut;
      button.type = "button";
      button.className = `dia${chosen ? " sel" : between ? " meio" : ""}`;
      button.textContent = String(index + 1);
      button.setAttribute("aria-label", `${index + 1} de ${monthName.toLowerCase()}`);
      button.setAttribute("aria-pressed", String(chosen));
      button.disabled = day < today;
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        draft = { ...draft, ...pickDate(draft, day) };
        if (draft.checkOut) stage.after(350, () => (calendar.hidden = true));
        renderCalendar();
        renderFields();
      });
      return button;
    });
    find(calendar, "[data-dias]").replaceChildren(...blanks, ...days);
  };

  const renderBadges = () => {
    const { checkIn, checkOut, guests, rooms } = applied;
    const items: { text: string; keepIcon?: boolean; remove: () => void }[] = [];
    if (applied.city) items.push({ text: applied.city, keepIcon: true, remove: () => (city.value = "") });
    if (checkIn && checkOut) items.push({ text: `${shortDate(checkIn)} - ${shortDate(checkOut)}`, remove: () => (draft = { ...draft, checkIn: null, checkOut: null }) });
    if (guests) items.push({ text: plural(guests, "Hóspede", "Hóspedes"), remove: () => (draft = { ...draft, guests: 0 }) });
    if (rooms) items.push({ text: plural(rooms, "quarto", "quartos"), remove: () => (draft = { ...draft, rooms: 0 }) });
    badges.hidden = !items.length;
    badges.replaceChildren(
      ...items.map(({ text, keepIcon, remove }) => {
        const badge = badgeModel.cloneNode(true) as HTMLElement;
        const label = [...badge.childNodes].find((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim());
        if (label) label.textContent = text;
        if (!keepIcon) badge.querySelector("svg")?.remove();
        const button = find(badge, "button");
        button.setAttribute("aria-label", `Remover ${text}`);
        button.addEventListener("click", () => {
          remove();
          renderFields();
          search({ scrollToResults: false });
        });
        return badge;
      }),
    );
  };

  const renderResults = () => {
    const active = isActive(applied);
    const found = cards.filter(({ dataset }) => matches({ city: dataset.c ?? "", guests: Number(dataset.h), rooms: Number(dataset.q) }, applied));
    const shown = found.length ? found : cards;
    cards.forEach((card) => {
      card.hidden = !shown.includes(card);
      if (card.hidden || !stage.animated) return;
      card.animate([{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], { duration: 420, delay: shown.indexOf(card) * 50, fill: "backwards", easing: "ease-out" });
    });
    find(screen, "[data-vazio]").hidden = found.length > 0;
    heading.textContent = active ? "Resultados da pesquisa " : "Todas as acomodações";
    if (active) {
      const total = document.createElement("small");
      total.textContent = `(${found.length})`;
      heading.append(total);
    }
    const summaryText = active ? plural(found.length, "acomodação encontrada", "acomodações encontradas") : "Explore hospedagens únicas espalhadas pelo Brasil";
    if (summary.lastChild) summary.lastChild.textContent = summaryText;
    summary.hidden = active && !found.length;
    find(screen, "[data-enc]").textContent = `Encontramos ${plural(shown.length, "opção compatível", "opções compatíveis")} com sua busca.`;
    renderBadges();
  };

  function search({ scrollToResults }: { scrollToResults: boolean }) {
    closePopovers();
    draft.city = city.value.trim();
    applied = { ...draft };
    renderResults();
    if (scrollToResults) stage.scrollTo(stage.offsetOf(heading) - 40);
  }

  const reset = () => {
    city.value = "";
    draft = { ...EMPTY_SEARCH };
    renderFields();
    search({ scrollToResults: false });
  };

  dateButton.addEventListener("click", () => {
    renderCalendar();
    togglePopover(calendar, dateButton);
  });
  findAll(calendar, "[data-mv]").forEach((button) =>
    button.addEventListener("click", () => {
      monthOffset = Math.max(0, monthOffset + Number(button.dataset.mv));
      renderCalendar();
    }),
  );
  countFields.forEach(({ key, input, options }) => {
    (input.parentElement ?? input).addEventListener("click", () => togglePopover(options, input));
    input.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      togglePopover(options, input);
    });
    options.addEventListener("click", ({ target }) => {
      const option = target instanceof Element ? target.closest('[role="option"]') : null;
      if (!option) return;
      const value = Number(option.getAttribute("value"));
      draft = { ...draft, [key]: draft[key] === value ? 0 : value };
      options.hidden = true;
      renderFields();
    });
  });
  city.addEventListener("input", renderFields);
  clearCity.addEventListener("click", () => {
    city.value = "";
    renderFields();
  });
  clearFilters.addEventListener("click", reset);
  find(screen, "[data-limpar]").addEventListener("click", reset);
  find(screen, "form").addEventListener("submit", (event) => {
    event.preventDefault();
    search({ scrollToResults: true });
  });
  screen.addEventListener("keydown", ({ key }) => {
    if (key === "Escape") closePopovers();
  });
  screen.addEventListener("pointerdown", ({ target }) => {
    const anchors = [...popovers, dateButton, ...countFields.map(({ input }) => input.parentElement ?? input)];
    if (target instanceof Node && !anchors.some((anchor) => anchor.contains(target))) closePopovers();
  });
  scroll.addEventListener(
    "scroll",
    () => {
      const top = scroll.scrollTop;
      if (Math.abs(top - scrollWhenOpened) > 90) closePopovers();
      if (!stage.animated) return;
      logo.style.transform = `translateY(${Math.min(120, top * 0.3)}px) scale(${1 - Math.min(0.5, top / 400)})`;
      tagline.style.transform = `translateY(${Math.min(80, top * 0.2)}px)`;
      tagline.style.opacity = String(Math.max(0, 1 - top / 300));
    },
    { passive: true },
  );
  renderFields();

  return {
    // Digita uma cidade e busca de verdade quando a janela aparece
    open() {
      let ticks = 0;
      stage.every(90, (stop) => {
        if (stage.touched || !stage.animated) return stop();
        ticks += 1;
        const typed = ticks - 13;
        if (typed < 1) return;
        city.value = PRESENTATION_CITY.slice(0, typed);
        renderFields();
        if (typed < PRESENTATION_CITY.length + 5) return;
        stop();
        search({ scrollToResults: true });
      });
    },
  };
};
