import { find, withAssets } from "../shared/dom";
import type { DemoModule } from "../shared/types";
import html from "./markup.html?raw";
import readings from "./readings.json";
import { criar } from "./vendor/demo.js";
import "../shared/sora.css";
import "./style.css";

const assets = import.meta.glob<string>("./assets/*.{svg,webp}", { eager: true, query: "?url", import: "default" });
const iconUrl = (name: string) => assets[`./assets/${name}.svg`] ?? assets[`./assets/${name}.webp`] ?? "";

export const markup = withAssets(html, assets);

export const start: DemoModule["start"] = (stage) => {
  const clock = criar(find(stage.screen, ".m_app"), readings, iconUrl, stage.calm);
  stage.onResize(() => clock.caber());
  stage.onDispose(() => clock.fim());
  return {
    setVisible: (visible) => clock.mostrar(visible),
    open: () => stage.after(900, () => clock.passar()),
  };
};
