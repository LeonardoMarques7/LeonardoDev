import { useEffect, useRef, useState } from "react";
import type { DemoId } from "../content/types";
import dormeaquiPoster from "../videos/dormeaqui.webp";
import dormeaquiVideo from "../videos/dormeaqui.mp4";
import meteoraPoster from "../videos/meteora.webp";
import meteoraVideo from "../videos/meteora.mp4";
import normaflowPoster from "../videos/normaflow.webp";
import normaflowVideo from "../videos/normaflow.mp4";
import { DEMOS } from "./registry";
import { WindowBar } from "./WindowBar";

const VIDEOS: Record<DemoId, { src: string; poster: string; alt: string }> = {
  meteora: { src: meteoraVideo, poster: meteoraPoster, alt: "Meteora em uso: o relógio de 24 horas, as atividades e o histórico da semana" },
  normaflow: { src: normaflowVideo, poster: normaflowPoster, alt: "Página da pesquisa do NormaFlow rolando pelos resultados" },
  dormeaqui: { src: dormeaquiVideo, poster: dormeaquiPoster, alt: "Busca por Campos do Jordão no DormeAqui, com três acomodações encontradas" },
};

/** No celular, o projeto aparece em vídeo: não recebe toque, então a rolagem é sempre a da página. */
export function DemoVideo({ id }: { id: DemoId }) {
  const { address, href, note } = DEMOS[id];
  const { src, poster, alt } = VIDEOS[id];
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const element = video.current;
    if (!element) return;
    let pausedByScroll = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Toca só enquanto está à vista. Se a pessoa pausou, continua pausado.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          // O aparelho pode recusar, como no modo de pouca energia; aí fica a imagem e o botão
          if (pausedByScroll) element.play().catch(() => undefined);
        } else if (!element.paused) {
          pausedByScroll = true;
          element.pause();
        } else if (element.currentTime > 0) {
          pausedByScroll = false;
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const toggle = () => {
    const element = video.current;
    if (!element) return;
    if (element.paused) element.play().catch(() => undefined);
    else element.pause();
  };

  return (
    <div className="overflow-hidden rounded-card md:hidden border border-solid border-frame bg-white text-left">
      <WindowBar address={address} href={href} />
      <div className="demo-video" data-video={id}>
        <img src={poster} alt={alt} width={720} height={1090} loading="lazy" />
        <video ref={video} src={src} preload="none" muted loop playsInline disablePictureInPicture aria-hidden="true" tabIndex={-1} onPlay={() => setPlaying(true)} onPlaying={() => setShown(true)} onPause={() => setPlaying(false)} data-shown={shown || undefined} />
      </div>
      <div className="flex items-center gap-2 py-1.5 pl-4 pr-1.5">
        <p className="flex-1 text-sm/5 text-muted">{note}</p>
        <button type="button" onClick={toggle} aria-label={playing ? "Pausar vídeo" : "Tocar vídeo"} className="flex size-11 flex-none items-center justify-center rounded-full border-0 bg-tint text-brand">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d={playing ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5v14l11-7z"} />
          </svg>
        </button>
      </div>
    </div>
  );
}
