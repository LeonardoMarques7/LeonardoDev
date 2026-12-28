import { ABOUT_BLOCKS, ABOUT_STATEMENT, SKILLS } from "../content/profile";
import { RevealText } from "./RevealText";

export function AboutSection() {
  return (
    <section id="sobre" className="bg-brand text-white">
      <div className="shell py-[72px] md:py-[120px]">
        <h2 className="label">Sobre mim</h2>
        <p className="mt-5 text-[33px]/[41px] font-medium tracking-[-.035em] md:text-[clamp(28px,4vw,50px)]/[1.22]">
          <RevealText text={ABOUT_STATEMENT} />
        </p>
        <div data-progress="short" className="mt-[72px]">
          <div className="rise grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-x-12 gap-y-9">
            {ABOUT_BLOCKS.map(({ title, text }) => (
              <div key={title}>
                <h3>{title}</h3>
                <p className="mt-2.5 text-ice">{text}</p>
              </div>
            ))}
          </div>
        </div>
        <div data-progress="short" className="mt-16">
          <dl className="rise grid grid-cols-2 gap-x-5 gap-y-6 md:grid-cols-[repeat(auto-fit,minmax(210px,1fr))] md:gap-x-10">
            {SKILLS.map(({ title, text }) => (
              <div key={title}>
                <dt className="font-semibold">{title}</dt>
                <dd className="text-ice">{text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
