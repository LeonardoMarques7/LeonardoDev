import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import type { StoryText } from "../content/types";
import { PlayButton } from "../demos/PlayButton";
import { VideoCard } from "../demos/VideoCard";
import { FIRST_MOMENT, playWhileVisible, SceneClock } from "./playback";
import { sceneOpacity, stepAt } from "./timing";

export interface StageProps {
  /** Momento da cena, em segundos. */
  time: number;
  /** Desenho em pé, usado para gravar o vídeo do celular. */
  phone: boolean;
}

interface StoryProps {
  content: StoryText;
  /** Duração da cena, em segundos. */
  duration: number;
  /** Velocidade: abaixo de 1, a cena passa mais devagar. */
  pace: number;
  /** Momento em que cada legenda começa. */
  stepTimes: readonly number[];
  video: { src: string; poster: string };
  children: (stage: StageProps) => ReactNode;
}

const STAGE = { desktop: { width: 1112, height: 600 }, phone: { width: 350, height: 510 } };
/** Pausa no fim, antes de recomeçar. */
const REST = 2.2;

const PHONE_QUERY = "(max-width: 760px)";
const watchPhone = (notify: () => void) => {
  const media = matchMedia(PHONE_QUERY);
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
};

/** Janela sem endereço: as cenas não são um site que dá para abrir. */
function SceneBar({ label }: { label: string }) {
  return (
    <p className="flex min-h-11 items-center gap-[7px] border-0 border-b border-solid border-frame bg-white px-3.5 text-sm/5 text-[#3b4660]">
      {[0, 1, 2].map((dot) => (
        <span key={dot} aria-hidden="true" className="size-2.5 flex-none rounded-full bg-[#cfd6e4]" />
      ))}
      <span className="ml-2">{label}</span>
    </p>
  );
}

function Steps({ steps, active }: { steps: readonly string[]; active: number }) {
  return (
    <div className="story-steps">
      {steps.map((step, index) => (
        <p key={step} data-active={index === active}>
          {step}
        </p>
      ))}
    </div>
  );
}

/** Uma cena da LBN no mesmo formato dos projetos: janela que toca sozinha no computador e vídeo no celular. */
export function Story({ content, duration, pace, stepTimes, video, children }: StoryProps) {
  const { id, label, title, text, steps, alt, note } = content;
  const total = duration / pace + REST;
  const frame = useRef<HTMLDivElement>(null);
  const player = useRef<SceneClock>(null);
  const [clock, setClock] = useState(FIRST_MOMENT);
  const [playing, setPlaying] = useState(false);
  const [width, setWidth] = useState(1080);
  const phone = useSyncExternalStore(watchPhone, () => matchMedia(PHONE_QUERY).matches, () => false);

  const momentAt = (seconds: number) => Math.min(duration, seconds * pace);
  const time = momentAt(clock);
  const stage = phone ? STAGE.phone : STAGE.desktop;

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const scene = new SceneClock(total, (now, running) => {
      setClock(now);
      setPlaying(running);
    });
    player.current = scene;
    const release = playWhileVisible(element, scene, 0.5);
    const observer = new ResizeObserver(() => setWidth(element.offsetWidth || 1080));
    observer.observe(element);
    return () => {
      release();
      observer.disconnect();
      scene.pause();
    };
  }, [total]);

  const toggle = () => {
    if (player.current?.paused) void player.current.play();
    else player.current?.pause();
  };

  return (
    <div className="story">
      <div data-progress="short">
        <div className="rise">
          <h3 className="story-title">{title}</h3>
          <p className="mt-2.5 max-w-[600px] md:mx-auto">{text}</p>
        </div>
      </div>
      <div data-progress="long" className="window-zoom">
        <div className="hidden md:block overflow-hidden rounded-card border border-solid border-frame bg-white text-left">
          <SceneBar label={label} />
          <div ref={frame} className="story-frame" data-story={id} style={{ aspectRatio: `${stage.width} / ${stage.height}` }}>
            <div className="story-stage" role="img" aria-label={alt} style={{ width: stage.width, height: stage.height, transform: `scale(${(width / stage.width).toFixed(4)})`, opacity: sceneOpacity(clock, total) }}>
              {children({ time, phone })}
            </div>
          </div>
          <div className="flex items-center gap-5 py-2 pl-[18px] pr-2">
            <Steps steps={steps} active={stepAt(stepTimes, time)} />
            <p className="flex-none text-sm/5 text-muted">{note}</p>
            <PlayButton playing={playing} subject="animação" onClick={toggle} />
          </div>
        </div>
        <VideoCard
          id={id}
          {...video}
          alt={alt}
          width={STAGE.phone.width * 2}
          height={STAGE.phone.height * 2}
          note={note}
          bar={<SceneBar label={label} />}
          caption={(seconds) => <Steps steps={steps} active={stepAt(stepTimes, momentAt((seconds + FIRST_MOMENT) % total))} />}
        />
      </div>
    </div>
  );
}
