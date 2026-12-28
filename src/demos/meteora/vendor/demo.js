// Demonstração do Meteora no portfólio: as mesmas peças do site, com uma foto real dos dados.
import {
  MEASURES, buildForecast, buildHistory, daySummary, forecastDays, formatMeasure, formatNumber, humidityText,
  iconFor, isNight, mergeHours, summarize, windText,
} from "./weather.js";
import { Scene } from "./scene.js";
import { View } from "./view.js";
import { ACTIVITIES, bestWindow, describe, gauges, toSample, windowText } from "./activities/rules.js";

const ROWS = 8, SWIPE_STEP = 26;
const PERIOD = { "24h": "nas últimas 24 horas", "7d": "nos últimos 7 dias", "30d": "nos últimos 30 dias" };

/** @param root o elemento da tela; @param dados { agora, inicio, horas }; @param icone devolve o endereço de um ícone */
export function criar(root, dados, icone, calmo) {
const AGORA = dados.agora;
const base = Date.parse(dados.inicio + "T00:00:00Z");
const hours = mergeHours(dados.horas.map((v, i) => ({ key: new Date(base + i * 36e5).toISOString().slice(0, 13), temperature: v[0], humidity: v[1], rainChance: v[2], rainMm: v[3], wind: v[4], code: v[5] })));
const saved = { interval: "900", mode: "real", theme: "auto" };
const state = {
  tab: "now", measure: "temperature", range: "7d", activity: "run", forecastIndex: null, historyIndex: null, page: 0,
  saved, draft: { ...saved }, status: "ready", data: { hours, reading: null },
  station: { city: "Sorocaba", state: "SP", latitude: -23.5015, longitude: -47.4526 },
};
const view = new View(root);
let model = null, dirty = true, passeio = 0, quadro = 0, vivo = false;
const parar = () => { clearInterval(passeio); passeio = 0; };
const scene = new Scene(view.front, view.back, {
  moonUrl: icone("moon"), sunUrl: icone("sun"), rainUrl: "", onShadow: (x, y) => view.shadow(x, y), onReady: () => { dirty = true; if (!quadro) parado(); },
});

// ---- modelo: tudo que a tela mostra, calculado a partir dos dados e do estado ----

function buildModel() {
  if (!state.data) return null;
  const now = AGORA, { hours, reading } = state.data;
  const forecast = buildForecast(hours, now, reading), history = buildHistory(hours, now, state.range);
  return { now, forecast, history, nowIndex: now.clock, minute: now.minute, days: forecastDays(forecast) };
}

const clamp = (value, last) => Math.max(0, Math.min(last, value));
const forecastIndex = () => clamp(state.forecastIndex ?? model.nowIndex, model.forecast.length - 1);
const historyIndex = () => clamp(state.historyIndex ?? model.history.length - 1, model.history.length - 1);

function isDark(selected) {
  const { theme } = state.draft;
  // no automático, a tela escurece quando a hora escolhida é da noite
  return theme === "auto" ? isNight((selected ?? AGORA).clock) : theme === "escuro";
}

function sceneModel() {
  const selected = state.tab === "history" ? model.history[historyIndex()] : model.forecast[forecastIndex()];
  return { ...model, tab: state.tab, measure: state.measure, activity: state.activity, dark: isDark(selected), forecastIndex: forecastIndex(), historyIndex: model.history.length ? historyIndex() : 0 };
}

// ---- textos ----

function detailText(item, history) {
  const { measure } = state, value = item[MEASURES[measure].field];
  if (measure === "rain") return `${formatNumber(item.rainMm)} mm de chuva`;
  const limits = item.limits?.[measure];
  if (limits) return `Mín. ${formatMeasure(limits[0], measure)}   Máx. ${formatMeasure(limits[1], measure)}`;
  if (history) return `Média de ${formatMeasure(summarize(model.history, measure).average, measure)}`;
  return measure === "temperature" ? `Umidade de ${formatMeasure(item.humidity, "humidity")}` : measure === "humidity" ? humidityText(value) : windText(value);
}

function render() {
  dirty = true;
  const { tab, measure, station } = state, now = tab === "now", history = tab === "history", settings = tab === "settings", activities = tab === "activities";
  model = buildModel();
  const list = history ? model?.history : model?.forecast, item = list?.length ? list[history ? historyIndex() : forecastIndex()] : null;
  const hasData = Boolean(model?.forecast.some(hour => hour.temperature !== null) || model?.history.length), ready = Boolean(item) && hasData;
  view.root.dataset.measure = measure;
  view.tab(tab);
  view.place();
  view.theme(isDark(item));
  view.show({
    data: ready && !settings && !activities, now: ready && now, activities: ready && activities, history, settings, 
    away: state.forecastIndex !== null, hasHistory: Boolean(model?.history.length), 
    sourceCredit: ready && !settings && state.saved.mode === "real", moonCredit: now && measure !== "wind",
    empty: !ready && !settings, canRetry: state.status !== "loading",
  });
  view.front.hidden = view.back.hidden = !ready && !settings; // sem dados, fica só a cor de fundo do tema
  view.text({
    place: station ? `${station.city}, ${station.state}` : "Escolher cidade",
    city: station ? station.city : "Escolher cidade", uf: station ? `, ${station.state}` : "",
    coordinates: station ? `Estação em ${formatNumber(station.latitude, 2)}, ${formatNumber(station.longitude, 2)}` : "Estação não encontrada",
    ...emptyText(history),
  });
  for (const name of ["interval", "mode", "theme"]) view.choose(name, state.draft[name]);
  view.choose("range", state.range);
  const { title, field, unit, digits } = MEASURES[measure];
  view.text({ historyTitle: `${title} ${PERIOD[state.range]}` });
  if (!ready) { view.text({ spread: "" }); return; }
  if (activities) { renderActivities(item); return; }

  const value = item[field] ?? null, wholeDegrees = measure === "temperature" && !history;
  view.image("icon", icone(measure === "humidity" ? "humidity" : measure === "wind" ? "wind" : iconFor(item)));
  view.text({ measure: title, value: value === null ? "—" : formatNumber(value, wholeDegrees ? 0 : digits), unit: value === null ? "" : unit.trim(), moment: item.title, detail: detailText(item, history) });
  view.measures(Object.entries(MEASURES).map(([id, entry]) => ({ id, label: entry.label, icon: icone(entry.icon), value: formatMeasure(item[entry.field], id) })));
  view.choose("measure", measure);

  if (now) {
    const day = Math.floor(forecastIndex() / 24), first = day * 24;
    view.phrase(daySummary(model.forecast.slice(first, first + 24), day, day ? 0 : model.nowIndex).map(part => (part.text ? { ...part, index: first + part.clock } : part)));
    view.choose("hour", forecastIndex());
    view.options("day", model.days);
    view.choose("day", day);
  }
  if (history) {
    const { average, min, max } = summarize(model.history, measure);
    view.text({ average: formatMeasure(average, measure), spread: average === null ? "" : `De ${formatMeasure(min, measure)} a ${formatMeasure(max, measure)}` });
  }
}


function renderActivities(item) {
  const index = forecastIndex(), day = Math.floor(index / 24), isNow = index === model.nowIndex, sample = toSample(item);
  const best = (activity, offset) => bestWindow(activity, model.forecast.slice(offset * 24, offset * 24 + 24).map(toSample), offset ? 0 : model.nowIndex);
  const readings = gauges(sample), [feels, humidity, rain, wind] = readings;
  const { title, detail } = describe(ACTIVITIES.find(({ id }) => id === state.activity), sample, isNow);
  view.text({
    activityMoment: isNow ? `Agora, ${item.clock}h` : `${model.days[day]}, ${item.clock}h`, activityTitle: title, activityDetail: detail,
    activityGauges: readings.map(({ label, value }) => `${label} ${value}`).join(", "), dayName: model.days[day],
    feels: feels.value, humidity: humidity.value, rainChance: rain.value, wind: wind.value,
  });
  view.show({ rainFact: rain.level >= 1, windFact: wind.level >= 1 }); // no celular, só aparecem quando pesam na decisão
  view.activities(ACTIVITIES.map(activity => ({ id: activity.id, label: activity.label, time: windowText(best(activity, day), day === 0 && model.days.length > 1 ? best(activity, 1) : null) })));
  view.choose("activity", state.activity);
  view.enable({ previousDay: day > 0, nextDay: day < model.days.length - 1 });
}

function emptyText(history) {
  if (state.status === "loading") return { emptyTitle: "Buscando os dados da estação…", emptyDetail: "" };
  if (state.status === "error") return { emptyTitle: "Não foi possível carregar os dados", emptyDetail: state.error };
  return {
    emptyTitle: history ? "Ainda não há histórico para este período" : "Ainda não há dados desta cidade",
    emptyDetail: "Os dados aparecem aqui assim que o coletor gravar a primeira consulta.",
  };
}

function renderTable() {
  const rows = [...model.history].reverse(), pages = Math.max(1, Math.ceil(rows.length / ROWS));
  state.page = clamp(state.page, pages - 1);
  view.table(rows.slice(state.page * ROWS, (state.page + 1) * ROWS).map(item => [
    item.clock === undefined ? item.label : item.title, formatNumber(item.temperature), formatNumber(item.humidity, 0), formatNumber(item.rainMm), formatNumber(item.wind),
  ]), state.page, pages);
}


// ---- interação ----

function select(index) {
  if (!model || index === null) return;
  const history = state.tab === "history", last = (history ? model.history : model.forecast).length - 1;
  if (last < 0) return;
  const next = clamp(index, last);
  if (next === (history ? historyIndex() : forecastIndex())) return;
  if (history) state.historyIndex = next === last ? null : next;
  else state.forecastIndex = next === model.nowIndex ? null : next;
  render();
}
const step = amount => { if (model) select((state.tab === "history" ? historyIndex() : forecastIndex()) + amount); };
const canScroll = () => state.tab !== "settings" && !view.dialogOpen;

function goTo(tab, push = true) {
  if (tab === state.tab) return;
  if (state.tab === "settings") state.draft = { ...state.saved }; // saiu sem salvar
  Object.assign(state, { tab, historyIndex: null, page: 0 });
  render();
}

const actions = {
  city: () => view.toast("Na demonstração, só Sorocaba. No site, qualquer cidade do Brasil."),
  now: () => { state.forecastIndex = null; render(); },
  previousDay: () => step(-24),
  nextDay: () => step(24),
  table: () => { state.page = 0; renderTable(); view.records.show(); },
  retry: () => { render(); },
  save: () => { state.saved = { ...state.draft }; view.toast("Ajustes salvos"); },
};
const choices = {
  measure: value => { state.measure = value; },
  activity: value => { state.activity = value; },
  day: value => { const day = Number(value); state.forecastIndex = day === 0 ? null : day * 24 + forecastIndex() % 24; },
  hour: value => { state.forecastIndex = Number(value) === model.nowIndex ? null : Number(value); }, // trecho da frase do dia
  range: value => { Object.assign(state, { range: value, historyIndex: null, page: 0 }); },
  interval: value => { state.draft.interval = value; },
  mode: value => { state.draft.mode = value; },
  theme: value => { state.draft.theme = value; },
};

view.root.addEventListener("click", event => {
  const target = event.target.closest("button, a");
  if (!target) return;
  if (target.dataset.tab) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault(); goTo(target.dataset.tab);
  } else if (target.dataset.action) actions[target.dataset.action]();
  else if (target.dataset.page) { state.page += Number(target.dataset.page); renderTable(); }
  else if (target.dataset.value !== undefined) { choices[target.closest("[data-chips]").dataset.chips](target.dataset.value); render(); }
});

function point(event, clicked) {
  if (!model || !canScroll()) return;
  const box = view.front.getBoundingClientRect(), scale = view.front.clientWidth / box.width;
  select(scene.pick((event.clientX - box.left) * scale, (event.clientY - box.top) * scale, clicked, sceneModel()));
}
view.front.addEventListener("mousemove", event => point(event, false));
view.front.addEventListener("click", event => point(event, true));
view.front.addEventListener("keydown", event => {
  const amount = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1, PageUp: -3, PageDown: 3 }[event.key];
  if (amount && canScroll()) { event.preventDefault(); step(amount); }
});

let touch = null;
const mover = amount => { parar(); step(amount); };
view.front.addEventListener("touchstart", event => { touch = [event.touches[0].clientX, event.touches[0].clientY]; }, { passive: true });
view.front.addEventListener("touchmove", event => {
  if (!touch || !canScroll() || event.touches.length > 1) return;
  const { clientX, clientY } = event.touches[0], delta = touch[0] - clientX;
  if (Math.abs(delta) <= Math.abs(touch[1] - clientY)) return; // na vertical, quem rola é a página
  event.preventDefault();
  const amount = Math.trunc(delta / SWIPE_STEP);
  if (amount) { touch = [clientX, clientY]; mover(amount); }
}, { passive: false });


root.addEventListener("pointerdown", parar);
root.addEventListener("keydown", event => { if (event.key === "Enter" && event.target.dataset.tab) goTo(event.target.dataset.tab); });

// ---- animação ----

function parado() { if (model) scene.draw(0, sceneModel()); }
function frame(time) {
  quadro = requestAnimationFrame(frame);
  if (calmo.matches) { if (dirty) { dirty = false; parado(); } return; }
  scene.draw(time / 1000, sceneModel());
}
render(); parado();
return {
  /** Anima só enquanto a janela está na tela. */
  mostrar(sim) {
    if (sim === vivo) return;
    vivo = sim;
    if (sim) quadro = requestAnimationFrame(frame); else { cancelAnimationFrame(quadro); quadro = 0; parar(); }
  },
  caber() { view.fit(); dirty = true; if (!quadro) parado(); },
  /** Passa as 24 horas seguintes uma vez, como quem arrasta o relógio. */
  passar() {
    if (calmo.matches || passeio || state.tab !== "now") return;
    let n = 0;
    passeio = setInterval(() => { n += 1; if (n > 24) { state.forecastIndex = null; render(); parar(); } else step(1); }, 260);
  },
  fim() { cancelAnimationFrame(quadro); parar(); },
};
}
