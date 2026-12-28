import type { EventEntry } from "../content/types";
import entrance from "../images/web-summit-entrance.webp";

/** O único zoom da página: a foto cresce enquanto a pessoa rola. */
export function EventMoment({ entry }: { entry: EventEntry }) {
  return (
    <li className="text-center">
      <span aria-hidden="true" className="mx-auto mb-8 block h-[104px] w-1 bg-brand" />
      <div data-progress="short">
        <div className="rise">
          <time dateTime={entry.date} className="mb-2 block text-xl font-semibold text-brand">
            {entry.month} {entry.year}
          </time>
          <h2 className="text-[clamp(42px,7vw,92px)]">{entry.title}</h2>
          <p className="mx-auto mt-[18px] max-w-[660px] text-xl/8">{entry.text}</p>
        </div>
      </div>
      <figure data-progress="long" className="mx-auto mt-11 max-w-[1080px]">
        <div className="zoom-frame aspect-[3/2] overflow-hidden rounded-card">
          <img
            src={entrance}
            width={800}
            height={533}
            loading="lazy"
            alt="Entrada do Web Summit Rio, com um painel laranja e pessoas de mochila, de costas, chegando ao evento"
            className="zoom-photo size-full object-cover"
          />
        </div>
        <figcaption className="mx-auto max-w-[620px] pt-[18px] text-muted">{entry.caption}</figcaption>
      </figure>
      <span aria-hidden="true" className="mx-auto mt-8 block h-[72px] w-1 bg-brand" />
    </li>
  );
}
