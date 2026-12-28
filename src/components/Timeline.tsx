import { TIMELINE } from "../content/timeline";
import { EventMoment } from "./EventMoment";
import { ProjectBlock } from "./ProjectBlock";

export function Timeline() {
  return (
    <section id="linha" aria-label="Linha do tempo">
      <ol>
        {TIMELINE.map((entry, index) => {
          if (entry.kind === "event") return <EventMoment key={entry.title} entry={entry} />;
          const projectsBefore = TIMELINE.slice(0, index).filter(({ kind }) => kind === "project").length;
          const next = TIMELINE[index + 1];
          return <ProjectBlock key={entry.title} entry={entry} flipped={projectsBefore % 2 === 1} connected={next?.kind === "project"} last={!next} />;
        })}
      </ol>
    </section>
  );
}
