import type { CSSProperties, ReactNode } from "react";
import type { StoryCaption, StoryText } from "../content/types";
import { captionOpacity, clamp01, ease } from "./timing";
import { useStory } from "./useStory";

export interface StageProps {
  /** Momento da história, em segundos. */
  time: number;
  /** Desenho em pé, para o celular. */
  phone: boolean;
}

interface StoryProps {
  content: StoryText;
  /** Duração em segundos. */
  duration: number;
  /** Altura do trilho em telas: quanto maior, mais devagar a história passa. */
  screens: number;
  /** Quando cada legenda, da segunda em diante, começa e termina de entrar. */
  captionTimes: readonly (readonly [start: number, end: number])[];
  /** Começo e fim de cada traço de andamento. */
  chapters: readonly (readonly [start: number, end: number])[];
  /** Quadros parados de quem prefere menos movimento, em ordem. */
  stills: readonly number[];
  children: (stage: StageProps & { visible: boolean; calm: boolean }) => ReactNode;
}

const STAGE = {
  desktop: { width: 1112, height: 600, around: 248, side: 48, maxScale: 1.3 },
  phone: { width: 350, height: 510, around: 305, side: 40, maxScale: 1.2 },
};

function Caption({ caption, index, moment, phone, calm }: { caption: StoryCaption; index: number; moment: number; phone: boolean; calm: boolean }) {
  const shift = calm ? 0 : (index - moment) * (phone ? 16 : 24);
  return (
    <div style={{ opacity: captionOpacity(index, moment), transform: `translateY(${shift.toFixed(1)}px)` }}>
      <h3>{caption.title}</h3>
      <p>{caption.text}</p>
    </div>
  );
}

/** Uma história presa na tela, contada pela rolagem: legendas em cima, a cena no meio, o andamento embaixo. */
export function Story({ content, duration, screens, captionTimes, chapters, stills, children }: StoryProps) {
  const { track, panel, progress, visible, size, phone, calm } = useStory();
  const still = stills[Math.min(stills.length - 1, Math.floor(progress * stills.length))] ?? 0;
  const time = calm ? still : progress * duration;
  const moment = captionTimes.reduce((sum, [start, end]) => sum + ease(start, end, time), 0);
  const stage = phone ? STAGE.phone : STAGE.desktop;
  const scale = Math.max(0.3, Math.min(stage.maxScale, (size.width - stage.side) / stage.width, (size.height - stage.around) / stage.height));

  return (
    <div ref={track} className="story" data-story={content.id} style={{ "--screens": screens } as CSSProperties}>
      <div ref={panel} className="story-panel">
        <p className="story-topic">{content.topic}</p>
        <div className="story-captions">
          {content.captions.map((caption, index) => (
            <Caption key={caption.title} caption={caption} index={index} moment={moment} phone={phone} calm={calm} />
          ))}
        </div>
        <div className="story-frame" style={{ width: stage.width * scale, height: stage.height * scale }}>
          <div className="story-stage" role="img" aria-label={content.alt} style={{ width: stage.width, height: stage.height, transform: `scale(${scale.toFixed(4)})` }}>
            {children({ time, phone, visible, calm })}
          </div>
        </div>
        <div className="story-foot">
          <span className="story-chapters" aria-hidden="true">
            {chapters.map(([start, end]) => (
              <i key={start} style={{ "--done": clamp01((time - start) / (end - start)).toFixed(3) } as CSSProperties} />
            ))}
          </span>
          <span>{content.note}</span>
        </div>
      </div>
    </div>
  );
}
