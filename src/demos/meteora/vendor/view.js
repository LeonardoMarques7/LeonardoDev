// Textos e botões por cima do desenho. A estrutura nasce uma vez; depois só o conteúdo muda.
import { isPhone, isRoomy, screenLayout, screenScale } from "./layout.js";
import { ICONS } from "./activities/icons.js";

// sol com nuvem, relógio que volta e engrenagem: Lucide Icons, licença ISC
const TABS = [
  ["now", "/", "Agora", "M12 2v2M4.93 4.93l1.41 1.41M20 12h2M19.07 4.93l-1.41 1.41M15.947 12.65a4 4 0 0 0-5.925-4.128M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z"],
  ["activities", "/atividades", "Atividades", ICONS.run],
  ["history", "/historico", "Histórico", "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8M3 3v5h5M12 7v5l4 2"],
  ["settings", "/configuracoes", "Ajustes", "M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2zM12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6"],
];
const SEARCH = "M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14M16 16l4.5 4.5";
const SHARE = "M12 3v12M8 7l4-4 4 4M7 11H5v10h14V11h-2";
const PIN = "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11M12 7.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 0 0 0-5";
const CANVAS_LABEL = {
  now: "Relógio de 24 horas. Toque, role, deslize ou use as setas para trocar a hora",
  activities: "Cena da atividade com régua de horas. Toque na régua, role, deslize ou use as setas para trocar a hora",
  history: "Gráfico do histórico. Toque, role, deslize ou use as setas para trocar o dia ou a hora",
};
export const routeOf = tab => TABS.find(([id]) => id === tab)[1];
export const tabOf = path => (TABS.find(([, route]) => route === (path.replace(/\/$/, "") || "/")) || TABS[0])[0];

const chips = (name, label, options = []) => `<div class="m_chips" data-chips="${name}" role="group" aria-label="${label}">${options.map(([value, text]) =>
  `<button type="button" data-value="${value}" aria-pressed="false">${text}</button>`).join("")}</div>`;

const field = (label, content) => `<div><p class="m_muted m_field-label">${label}</p>${content}</div>`;

const strokeIcon = (path, size = 20) => `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;

export const TEMPLATE = `
  <canvas class="m_layer m_back" aria-hidden="true"></canvas>
  <canvas class="m_layer m_front" tabindex="0" role="img" aria-label="Relógio de 24 horas. Toque, role, deslize ou use as setas para trocar a hora"></canvas>

  <header class="m_top">
    <strong class="m_brand">Meteora</strong>
    <div class="m_bar">
      <span class="m_bar-glow" aria-hidden="true"></span>
      <nav class="m_dock" aria-label="Navegação">
        <span class="m_dock-mark" aria-hidden="true"></span>
        ${TABS.map(([id, route, label, path]) => `<a role="link" tabindex="0" data-tab="${id}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg><span>${label}</span></a>`).join("")}
      </nav>
      <button type="button" class="m_place" data-action="city" aria-haspopup="dialog">${strokeIcon(PIN, 18)}<span class="m_place-name"><span data-text="city">Carregando…</span><span data-text="uf"></span></span></button>
    </div>
  </header>

  <div class="m_center" data-show="data" role="status">
    <img data-src="icon" alt="" width="84" height="84">
    <p class="m_muted" data-text="measure"></p>
    <p class="m_value"><span data-text="value"></span><span class="m_unit" data-text="unit"></span></p>
    <p class="m_moment" data-text="moment"></p>
    <p class="m_muted m_detail" data-text="detail"></p>
  </div>

  <div class="m_measures" data-chips="measure" data-show="data" role="group" aria-label="Medida"></div>

  <section class="m_side" data-show="now">
    <h1 class="m_phrase" data-chips="hour"></h1>
    ${chips("day", "Dia")}
    <button type="button" class="m_ghost" data-action="now" data-show="away">Voltar para agora</button>
  </section>

  <section class="m_activity" data-show="activities" hidden>
    <div class="m_activity-text" role="status">
      <p data-text="activityMoment"></p>
      <h1 data-text="activityTitle"></h1>
      <p data-text="activityDetail"></p>
      <p class="m_facts"><span>Sensação <b data-text="feels"></b></span><span>Umidade <b data-text="humidity"></b></span><span data-show="rainFact">Chuva <b data-text="rainChance"></b></span><span data-show="windFact">Vento <b data-text="wind"></b></span></p>
      <p class="m_sr-only" data-text="activityGauges"></p>
    </div>
    <div class="m_activity-list" data-chips="activity" role="group" aria-label="Atividade e melhor horário"></div>
    <div class="m_activity-day">
      <div class="m_stepper" role="group" aria-label="Dia">
        <button type="button" data-action="previousDay" aria-label="Dia anterior">${strokeIcon(ICONS.previous)}</button>
        <b role="status"><span class="m_day-name" data-text="dayName"></span><span class="m_day-hour" data-text="activityMoment"></span></b>
        <button type="button" data-action="nextDay" aria-label="Próximo dia">${strokeIcon(ICONS.next)}</button>
      </div>
      <button type="button" class="m_back-now" data-action="now" data-show="away">Voltar para agora</button>
    </div>
  </section>

  <section class="m_side" data-show="history">
    <h1 data-text="historyTitle"></h1>
    <p class="m_average" data-show="hasHistory">Média de <b data-text="average"></b></p>
    <p class="m_muted" data-text="spread"></p>
    ${chips("range", "Período", [["24h", "24 horas"], ["7d", "7 dias"], ["30d", "30 dias"]])}
    <button type="button" class="m_ghost" data-action="table" data-show="hasHistory" aria-haspopup="dialog">Ver registros</button>
  </section>

  <section class="m_settings" data-show="settings">
    <h1>Ajustes</h1>
    <p class="m_muted" data-text="coordinates"></p>
    <div class="m_settings-grid">
      ${field("Cidade", `<div class="m_row"><b class="m_city" data-text="place"></b><button type="button" class="m_ghost" data-action="city" aria-haspopup="dialog">Trocar cidade</button></div>`)}
      ${field("Atualizar a tela a cada", chips("interval", "Atualizar a tela a cada", [["10", "10 s"], ["60", "1 min"], ["300", "5 min"], ["900", "15 min"], ["1800", "30 min"]]))}
      ${field("Origem dos dados", chips("mode", "Origem dos dados", [["real", "Real (API)"], ["simulado", "Simulado"]]))}
      ${field("Aparência", chips("theme", "Aparência", [["auto", "Automático"], ["claro", "Claro"], ["escuro", "Escuro"]]))}
    </div>
    <button type="button" class="m_primary" data-action="save">Salvar ajustes</button>
  </section>

  <div class="m_empty" data-show="empty" role="status">
    <h2 data-text="emptyTitle"></h2>
    <p class="m_muted" data-text="emptyDetail"></p>
    <button type="button" class="m_ghost" data-action="retry" data-show="canRetry">Tentar de novo</button>
  </div>

  <p class="m_credit m_muted" data-show="sourceCredit">Dados do tempo: <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a><span data-show="moonCredit">. Lua: foto do Pexels, com a fase real de cada data.</span></p>
  <p class="m_toast" role="status" hidden></p>

  <dialog class="m_panel m_records" aria-label="Registros">
    <div class="m_row m_spread"><h2>Registros</h2><button type="button" class="m_ghost" data-close>Fechar</button></div>
    <table><thead><tr><th scope="col">Quando</th><th scope="col">Temp. °C</th><th scope="col">Umidade %</th><th scope="col">Chuva mm</th><th scope="col">Vento km/h</th></tr></thead><tbody></tbody></table>
    <div class="m_row m_end"><span class="m_muted" data-text="page"></span><button type="button" class="m_ghost" data-page="-1">Anterior</button><button type="button" class="m_ghost" data-page="1">Próxima</button></div>
  </dialog>

`;

export class View {
  constructor(root) {
    this.root = root;
    this.front = root.querySelector(".m_front");
    this.back = root.querySelector(".m_back");
    this.records = root.querySelector(".m_records");
    this.toastBox = root.querySelector(".m_toast");
    root.querySelectorAll("dialog").forEach(dialog => {
      dialog.querySelector("[data-close]")?.addEventListener("click", () => dialog.close());
      dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
    });
    const bar = root.querySelector(".m_bar");
    bar.addEventListener("pointermove", event => {
      const box = bar.getBoundingClientRect();
      bar.style.setProperty("--glow", `${(event.clientX - box.left) * bar.offsetWidth / box.width}px`);
    });
    this.fit();
  }

  get dialogOpen() { return this.records.open; }

  /** Ajusta a tela inteira à janela, para nada ficar fora da vista. */
  fit() {
    const { clientWidth: width, clientHeight: height } = this.root.parentElement, scale = screenScale(width, height);
    this.root.dataset.layout = isPhone(width, height) ? "phone" : "desktop";
    this.root.dataset.roomy = isRoomy(height / scale);
    this.root.style.zoom = scale;
    this.root.style.setProperty("--screen", `${height / scale}px`);
    this.place();
  }

  /** No celular, o valor do centro acompanha o lugar que o relógio, o gráfico ou o vento ocupam. */
  place() {
    const { tab, measure } = this.root.dataset;
    if (this.root.dataset.layout !== "phone" || !tab) return;
    const { center, dial } = screenLayout(this.root.clientWidth, this.root.clientHeight, { tab, measure });
    this.root.style.setProperty("--center-y", `${center.y}px`);
    this.root.style.setProperty("--center-scale", tab === "now" && measure !== "wind" ? Math.min(1.5, dial.inner / 109) : 1);
  }

  text(values) {
    for (const [name, value] of Object.entries(values)) {
      this.root.querySelectorAll(`[data-text="${name}"]`).forEach(node => { if (node.textContent !== value) node.textContent = value; });
    }
  }

  show(flags) {
    for (const [name, visible] of Object.entries(flags)) this.root.querySelectorAll(`[data-show="${name}"]`).forEach(node => { node.hidden = !visible; });
  }

  image(name, source) {
    const node = this.root.querySelector(`[data-src="${name}"]`);
    if (node.getAttribute("src") !== source) node.src = source;
  }

  options(name, list) {
    const box = this.root.querySelector(`[data-chips="${name}"]`), key = list.join("|");
    if (box.dataset.key === key) return;
    box.dataset.key = key;
    box.replaceChildren(...list.map((label, index) => {
      const button = document.createElement("button");
      button.type = "button"; button.dataset.value = index; button.textContent = label;
      return button;
    }));
  }

  /** Frase do dia: texto e, nos trechos com hora, um botão que leva o relógio até ela. */
  phrase(parts) {
    const box = this.root.querySelector(".m_phrase"), key = JSON.stringify(parts);
    if (box.dataset.key === key) return; // não recria os botões, para o foco do teclado continuar no lugar
    box.dataset.key = key;
    box.dataset.long = parts.reduce((length, part) => length + (part.text ?? part).length, 0) > 76; // no celular, passa de duas linhas
    box.replaceChildren(...parts.map(part => {
      if (typeof part === "string") return part;
      const button = document.createElement("button");
      button.type = "button"; button.dataset.value = part.index; button.dataset.kind = part.kind; button.textContent = part.text;
      button.setAttribute("aria-label", `${part.text}, ver ${part.clock}h no relógio`);
      return button;
    }));
  }

  measures(list) {
    const box = this.root.querySelector('[data-chips="measure"]');
    if (!box.childElementCount) {
      box.innerHTML = list.map(item => `<button type="button" data-value="${item.id}"><span><span class="m_muted">${item.label}</span><b></b></span><img src="${item.icon}" alt="" width="64" height="64"></button>`).join("");
    }
    list.forEach((item, index) => { const value = box.children[index].querySelector("b"); if (value.textContent !== item.value) value.textContent = item.value; });
  }

  activities(list) {
    const box = this.root.querySelector('[data-chips="activity"]');
    if (!box.childElementCount) {
      box.innerHTML = list.map(({ id, label }) => `<button type="button" data-value="${id}">${strokeIcon(ICONS[id], 25)}<span><b>${label}</b><span class="m_time"></span></span></button>`).join("");
    }
    list.forEach(({ time }, index) => { const node = box.children[index].querySelector(".m_time"); if (node.textContent !== time) node.textContent = time; });
  }

  enable(flags) {
    for (const [name, enabled] of Object.entries(flags)) this.root.querySelector(`[data-action="${name}"]`).disabled = !enabled;
  }

  /** Como choose, mas com vários botões marcados ao mesmo tempo. */
  mark(name, values) {
    this.root.querySelectorAll(`[data-chips="${name}"] button`).forEach(button => button.setAttribute("aria-pressed", String(values.includes(button.dataset.value))));
  }

  choose(name, value) {
    this.root.querySelectorAll(`[data-chips="${name}"] button`).forEach(button => {
      const chosen = button.dataset.value === String(value);
      if (chosen && button.getAttribute("aria-pressed") !== "true") this.#reveal(button);
      button.setAttribute("aria-pressed", String(chosen));
    });
  }

  // no celular os dias ficam em uma fileira que rola para o lado
  #reveal(button) {
    const row = button.parentElement;
    if (row.scrollWidth > row.clientWidth) row.scrollTo({ left: button.offsetLeft - (row.clientWidth - button.offsetWidth) / 2, behavior: "smooth" });
  }

  tab(name) {
    const index = TABS.findIndex(([id]) => id === name);
    this.root.dataset.tab = name;
    this.front.setAttribute("aria-label", CANVAS_LABEL[name] || CANVAS_LABEL.now);
    this.root.style.setProperty("--tab", index);
    this.root.querySelectorAll("[data-tab]").forEach(link => {
      if (link.dataset.tab === name) link.setAttribute("aria-current", "page"); else link.removeAttribute("aria-current");
    });
  }

  theme(dark) {
    this.root.dataset.theme = dark ? "dark" : "light";
  }

  shadow(x, y) {
    this.root.style.setProperty("--shadow-x", x);
    this.root.style.setProperty("--shadow-y", y);
  }

  toast(message) {
    clearTimeout(this.toastTimer);
    this.toastBox.textContent = message; this.toastBox.hidden = false;
    this.toastTimer = setTimeout(() => { this.toastBox.hidden = true; }, 3200);
  }

  table(rows, page, pages) {
    this.records.querySelector("tbody").replaceChildren(...rows.map(cells => {
      const row = document.createElement("tr");
      row.append(...cells.map(cell => Object.assign(document.createElement("td"), { textContent: cell })));
      return row;
    }));
    this.text({ page: `${page + 1} de ${pages}` });
    this.records.querySelector('[data-page="-1"]').disabled = page === 0;
    this.records.querySelector('[data-page="1"]').disabled = page >= pages - 1;
  }
}
