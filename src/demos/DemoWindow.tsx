import { useEffect, useRef, useState } from "react";
import type { DemoId } from "../content/types";
import { DEMOS } from "./registry";
import { DemoStage } from "./shared/DemoStage";
import { WindowBar } from "./WindowBar";
import "./shared/demo.css";

type Status = "waiting" | "ready" | "failed";

/** Janela com a página real do projeto, no computador; o celular usa DemoVideo. O conteúdo só é baixado quando ela se aproxima da tela. */
export function DemoWindow({ id }: { id: DemoId }) {
  const { address, href, note, action, load } = DEMOS[id];
  const frame = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>("waiting");

  useEffect(() => {
    const frameElement = frame.current;
    const screenElement = screen.current;
    if (!frameElement || !screenElement) return;
    let stage: DemoStage | undefined;
    let cancelled = false;

    const mount = async () => {
      try {
        const { markup, start } = await load();
        if (cancelled) return;
        // HTML próprio, fixado no build: nada aqui vem da rede ou de quem visita
        screenElement.innerHTML = markup;
        stage = new DemoStage(frameElement);
        stage.run(start);
        setStatus("ready");
      } catch (error) {
        console.error(`Demonstração ${id} não carregou`, error);
        if (!cancelled) setStatus("failed");
      }
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        void mount();
      },
      { rootMargin: "700px 0px" },
    );
    observer.observe(frameElement);
    return () => {
      cancelled = true;
      observer.disconnect();
      stage?.dispose();
      screenElement.replaceChildren();
    };
  }, [id, load]);

  return (
    <div className="@container hidden h-full md:flex flex-col overflow-hidden rounded-card border border-solid border-frame bg-white text-left">
      <WindowBar address={address} href={href} />
      <div ref={frame} className="demo relative flex flex-1 flex-col justify-center" data-demo={id} data-status={status}>
        <div ref={screen} className="demo-screen" hidden={status === "failed"} />
        {status === "failed" && <p className="px-[18px] py-16 text-center text-muted">A demonstração não carregou. Abra o projeto pelo endereço acima.</p>}
        <p className="demo-note">
          {note} {action}
        </p>
      </div>
    </div>
  );
}
