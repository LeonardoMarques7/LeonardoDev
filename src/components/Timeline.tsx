import { TIMELINE } from "../content/timeline";
import type { TimelineEntry } from "../content/types";
import { DemoVideo } from "../demos/DemoVideo";
import { DemoWindow } from "../demos/DemoWindow";
import team from "../images/web-summit-team.webp";
import { InvoiceStory } from "../stories/invoice/InvoiceStory";
import { RouteStory } from "../stories/route/RouteStory";
import { TelemetryStory } from "../stories/telemetry/TelemetryStory";
import { EntryText } from "./EntryText";
import { ZoomPhoto } from "./ZoomPhoto";

function TimelineItem({ entry }: { entry: TimelineEntry }) {
  if (entry.kind === "event") {
    return (
      <li id={entry.id} className="entry entry-event">
        <EntryText entry={entry} />
        <ZoomPhoto
          src={team}
          alt="Leonardo, à direita, com três colegas de rosto desfocado, em frente ao painel laranja do Web Summit Rio"
          caption={entry.caption}
          width={1600}
          height={1280}
          focus="50% 78%"
        />
      </li>
    );
  }
  if (entry.kind === "job") {
    return (
      <li id={entry.id} className="entry">
        <EntryText entry={entry} />
        <TelemetryStory />
        <RouteStory />
        <InvoiceStory />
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
