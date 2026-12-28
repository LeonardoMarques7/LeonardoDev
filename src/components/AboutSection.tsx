import { ABOUT_BLOCKS, ABOUT_STATEMENT, SKILLS } from "../content/profile";
import { RevealText } from "./RevealText";
import { SectionLabel } from "./SectionLabel";

export function AboutSection() {
  return (
    <section id="sobre" className="bg-white">
      <div className="shell py-[120px]">
        <SectionLabel>Sobre mim</SectionLabel>
        <p className="mt-5 text-[clamp(28px,4vw,50px)]/[1.22] font-medium tracking-[-.035em]">
          <RevealText text={ABOUT_STATEMENT} />
        </p>
        <div data-progress="short" className="mt-[72px]">
          <div className="rise grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-x-12 gap-y-9">
            {ABOUT_BLOCKS.map(({ title, text }) => (
              <div key={title}>
                <h3>{title}</h3>
                <p className="mt-2.5 text-muted">{text}</p>
              </div>
            ))}
          </div>
        </div>
        <div data-progress="short" className="mt-16">
          <dl className="rise grid grid-cols-[repeat(auto-fit,minmax(min(210px,100%),1fr))] gap-x-10 gap-y-6">
            {SKILLS.map(({ title, text }) => (
              <div key={title}>
                <dt className="font-semibold">{title}</dt>
                <dd className="text-muted">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
