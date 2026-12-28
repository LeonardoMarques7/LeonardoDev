import { TIMELINE } from "../content/timeline";
import type { TimelineEntry } from "../content/types";
import { DemoWindow } from "../demos/DemoWindow";
import entrance from "../images/web-summit-entrance.webp";
import { EntryText } from "./EntryText";
import { TimelineChips } from "./TimelineChips";
import { ZoomPhoto } from "./ZoomPhoto";

function TimelineItem({ entry }: { entry: TimelineEntry }) {
  if (entry.kind === "event") {
    return (
      <li id={entry.id} data-scene className="entry scene scene-photo scene-event">
        <div className="scene-stage">
          <EntryText entry={entry} />
          <ZoomPhoto
            src={entrance}
            alt="Entrada do Web Summit Rio, com um painel laranja e pessoas de mochila, de costas, chegando ao evento"
            caption={entry.caption}
            width={800}
            height={533}
            focus="50% 50%"
          />
        </div>
      </li>
    );
  }
  if (entry.kind === "project" && entry.demo) {
    return (
      <li id={entry.id} data-scene className="entry scene scene-window">
        <div className="scene-stage">
          <EntryText entry={entry} />
          <div data-progress="long" className="window-zoom">
            <DemoWindow id={entry.demo} />
          </div>
        </div>
      </li>
    );
  }
  return (
    <li id={entry.id} className="entry entry-plain">
      <EntryText entry={entry} />
    </li>
  );
}

export function Timeline() {
  return (
    <section id="linha" aria-label="Linha do tempo" data-scene className="shell pb-8 md:pb-28">
      <TimelineChips />
      <ol>
        {TIMELINE.map((entry) => (
          <TimelineItem key={entry.id} entry={entry} />
        ))}
      </ol>
    </section>
  );
}
