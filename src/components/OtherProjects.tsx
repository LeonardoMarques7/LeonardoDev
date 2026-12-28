import { OTHER_PROJECTS } from "../content/work";
import { SectionLabel } from "./SectionLabel";

export function OtherProjects() {
  return (
    <section data-progress="short" className="shell pb-[72px] pt-10 md:pt-[72px]">
      <div className="rise">
        <SectionLabel>Também fiz</SectionLabel>
        <ul>
          {OTHER_PROJECTS.map(({ name, href, text }) => (
            <li key={href} className="mt-3 max-w-[760px]">
              <a href={href} className="inline-block py-2 font-semibold">
                {name}
              </a>
              , {text}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
