import { OTHER_PROJECTS } from "../content/work";
import { SectionLabel } from "./SectionLabel";

export function OtherProjects() {
  return (
    <section data-progress="short" className="shell py-6 md:py-[72px]">
      <div className="rise">
        <SectionLabel>Também fiz</SectionLabel>
        <ul>
          {OTHER_PROJECTS.map(({ name, href, text }) => (
            <li key={href} className="max-w-[760px] border-0 border-t border-solid border-frame py-2 first:mt-3.5 md:mt-3 md:border-0 md:py-0 md:first:mt-3">
              <a href={href} className="text-link">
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
