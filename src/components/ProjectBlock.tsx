import type { ProjectEntry } from "../content/types";
import { DemoWindow } from "../demos/DemoWindow";

const TONES = {
  brand: { box: "bg-brand text-white", muted: "text-ice", button: "bg-white text-navy hover:bg-sky" },
  mist: { box: "bg-mist", muted: "text-muted", button: "bg-brand text-white hover:bg-brand-deep" },
  navy: { box: "bg-navy text-white", muted: "text-ice", button: "bg-white text-navy hover:bg-sky" },
  sky: { box: "bg-sky", muted: "text-[#3f4c66]", button: "bg-brand text-white hover:bg-brand-deep" },
} as const;

interface ProjectBlockProps {
  entry: ProjectEntry;
  /** Texto à direita e janela à esquerda, em telas largas. */
  flipped: boolean;
  /** Desenha a linha até o próximo projeto. */
  connected: boolean;
  last: boolean;
}

export function ProjectBlock({ entry, flipped, connected, last }: ProjectBlockProps) {
  const tone = TONES[entry.tone];
  const windowed = entry.demo !== undefined;
  const columns = !windowed || flipped ? "lg:grid-cols-[minmax(0,8fr)_minmax(0,5fr)]" : "lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]";
  const textColumn = windowed && flipped ? "lg:col-start-2" : "";
  const windowColumn = flipped ? "lg:col-start-1" : "lg:col-start-2";
  const [primary, ...others] = entry.links;

  return (
    <li data-progress="short" className={`relative grid gap-4 ${windowed ? "lg:grid-rows-[1fr_auto]" : ""} ${columns} ${connected || last ? "mb-[72px]" : ""}`}>
      <div className={`rise-near rounded-card p-[clamp(24px,3vw,40px)] ${tone.box} ${textColumn}`}>
        <h2 className="text-[clamp(34px,3.6vw,48px)]">{entry.title}</h2>
        <p className="mt-3.5 max-w-[600px]">{entry.text}</p>
        {entry.stack && <p className={`mt-2 font-medium ${tone.muted}`}>{entry.stack}</p>}
        {primary && (
          <div className="mt-3.5 flex flex-wrap items-center gap-x-6 gap-y-1">
            <a href={primary.href} className={`inline-flex min-h-12 items-center rounded-3xl px-[22px] font-semibold no-underline transition-colors ${tone.button}`}>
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
      <time
        dateTime={entry.date}
        className={`rise-far block rounded-card bg-white px-[clamp(24px,3vw,40px)] py-6 text-[clamp(38px,4vw,54px)] font-semibold leading-none tracking-[-.05em] text-brand ${textColumn}`}
      >
        {entry.month} <span className="lg:block">{entry.year}</span>
      </time>
      {entry.demo && (
        <div className={`grow lg:row-span-2 lg:row-start-1 ${windowColumn}`}>
          <DemoWindow id={entry.demo} />
        </div>
      )}
      {connected && <span aria-hidden="true" className="connector absolute left-1/2 top-full -ml-0.5 h-[72px] w-1 origin-top bg-brand" />}
    </li>
  );
}
