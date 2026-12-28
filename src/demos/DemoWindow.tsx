import { useEffect, useRef, useState } from "react";
import type { DemoId } from "../content/types";
import { DEMOS } from "./registry";
import { DemoStage } from "./shared/DemoStage";
import "./shared/demo.css";

type Status = "waiting" | "ready" | "failed";

const BAR = "flex min-h-11 items-center gap-[7px] border-0 border-b border-solid border-frame bg-white px-3.5 text-sm/5 text-[#3b4660] no-underline";

function WindowBar({ address, href }: { address: string; href: string }) {
  return (
    <a href={href} className={`group ${BAR}`} aria-label={`Abrir ${address}`}>
      {[0, 1, 2].map((dot) => (
        <span key={dot} aria-hidden="true" className="size-2.5 flex-none rounded-full bg-[#cfd6e4]" />
      ))}
      <span className="ml-2 min-w-0 flex-1 truncate group-hover:underline">{address}</span>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M7 17 17 7M9 7h8v8" />
      </svg>
    </a>
  );
}

/** Janela com a página real do projeto. O conteúdo só é baixado quando ela se aproxima da tela. */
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
    <div className="@container flex h-full flex-col overflow-hidden rounded-card border border-solid border-frame bg-white text-left">
      <WindowBar address={address} href={href} />
      <div ref={frame} className="demo relative flex flex-1 flex-col justify-center" data-demo={id} data-status={status}>
        <div ref={screen} className="demo-screen" hidden={status === "failed"} />
        {status === "failed" && <p className="px-[18px] py-16 text-center text-muted">A demonstração não carregou. Abra o projeto pelo endereço acima.</p>}
        <p className="demo-note">
          {note}
          {action && (
            <>
              {" "}
              <span className="hidden md:inline">Clique</span>
              <span className="md:hidden">Toque</span> {action}
            </>
          )}
        </p>
      </div>
    </div>
  );
}
