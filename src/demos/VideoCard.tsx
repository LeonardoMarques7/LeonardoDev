import { useEffect, useRef, useState, type ReactNode } from "react";
import { playWhileVisible } from "../stories/playback";
import { PlayButton } from "./PlayButton";

export interface VideoSource {
  src: string;
  poster: string;
  alt: string;
}

interface VideoCardProps extends VideoSource {
  id: string;
  bar: ReactNode;
  note: string;
  width: number;
  height: number;
  /** Legenda que acompanha o vídeo, a partir do segundo em que ele está. */
  caption?: (time: number) => ReactNode;
}

/** No celular, tudo o que se move aparece em vídeo: não recebe toque, então a rolagem é sempre a da página. */
export function VideoCard({ id, bar, note, src, poster, alt, width, height, caption }: VideoCardProps) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [shown, setShown] = useState(false);
  const [time, setTime] = useState(0);

  useEffect(() => {
    if (video.current) return playWhileVisible(video.current, video.current, 0.25);
  }, []);

  const toggle = () => {
    const element = video.current;
    if (!element) return;
    if (element.paused) element.play().catch(() => undefined);
    else element.pause();
  };

  return (
    <div className="overflow-hidden rounded-card md:hidden border border-solid border-frame bg-white text-left">
      {bar}
      <div className="demo-video" data-video={id} style={{ aspectRatio: `${width} / ${height}` }}>
        <img src={poster} alt={alt} width={width} height={height} loading="lazy" />
        <video
          ref={video}
          src={src}
          preload="none"
          muted
          loop
          playsInline
          disablePictureInPicture
          aria-hidden="true"
          tabIndex={-1}
          onPlay={() => setPlaying(true)}
          onPlaying={() => setShown(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={caption && ((event) => setTime(event.currentTarget.currentTime))}
          data-shown={shown || undefined}
        />
      </div>
      {caption?.(time)}
      <div className="flex items-center gap-2 py-1.5 pl-4 pr-1.5">
        <p className="flex-1 text-sm/5 text-muted">{note}</p>
        <PlayButton playing={playing} subject="vídeo" onClick={toggle} />
      </div>
    </div>
  );
}
