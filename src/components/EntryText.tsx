import type { TimelineEntry } from "../content/types";

/** Data, título, texto e links de um ponto da linha do tempo. */
export function EntryText({ entry }: { entry: TimelineEntry }) {
  const { date, when, title, text } = entry;
  const stack = entry.kind === "project" ? entry.stack : undefined;
  const [primary, ...others] = entry.kind === "project" ? entry.links : [];

  return (
    <div data-progress="short" className="scene-text">
      <div className="rise">
        <time dateTime={date} className="mb-1.5 block text-[17px] font-semibold text-brand md:mb-2 md:text-xl">
          {when}
        </time>
        <h2 className="entry-title">{title}</h2>
        <p className="mt-2.5 max-w-[600px] md:mx-auto md:mt-3.5">{text}</p>
        {stack && <p className="mt-2 font-medium text-muted">{stack}</p>}
        {primary && (
          <div className="mt-3.5 flex flex-wrap items-center gap-x-6 gap-y-1 md:justify-center">
            <a href={primary.href} className="inline-flex min-h-12 items-center rounded-3xl bg-brand px-[22px] font-semibold text-white no-underline transition-colors hover:bg-brand-deep">
              {primary.label}
            </a>
            {others.map(({ label, href }) => (
              <a key={href} href={href} className="text-link">
                {label}
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
