import { TIMELINE } from "../content/timeline";
import type { TimelineEntry } from "../content/types";
import { DemoVideo } from "../demos/DemoVideo";
import { DemoWindow } from "../demos/DemoWindow";
import entrance from "../images/web-summit-entrance.webp";
import { EntryText } from "./EntryText";
import { ZoomPhoto } from "./ZoomPhoto";

function TimelineItem({ entry }: { entry: TimelineEntry }) {
  if (entry.kind === "event") {
    return (
      <li id={entry.id} className="entry entry-event">
        <EntryText entry={entry} />
        <ZoomPhoto
          src={entrance}
          alt="Entrada do Web Summit Rio, com um painel laranja e pessoas de mochila, de costas, chegando ao evento"
          caption={entry.caption}
          width={800}
          height={533}
          focus="50% 50%"
        />
      </li>
    );
  }
  if (entry.kind === "project" && entry.demo) {
    return (
      <li id={entry.id} className="entry">
        <EntryText entry={entry} />
        <div data-progress="long" className="window-zoom">
          <DemoWindow id={entry.demo} />
          <DemoVideo id={entry.demo} />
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
    <section id="linha" aria-label="Linha do tempo" className="shell pb-8 md:pb-28">
      <ol>
        {TIMELINE.map((entry) => (
          <TimelineItem key={entry.id} entry={entry} />
        ))}
      </ol>
    </section>
  );
}
