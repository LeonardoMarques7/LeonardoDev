import { BEYOND_CODE, DELIVERY_STEPS } from "../content/work";
import badge from "../images/badge.webp";
import desk from "../images/desk.webp";
import { DeliverySteps } from "./DeliverySteps";
import { SectionLabel } from "./SectionLabel";
import { ZoomPhoto } from "./ZoomPhoto";

export function WorkSection() {
  return (
    <section id="trabalho" className="shell pb-16 pt-14 md:pb-28 md:pt-[104px]">
      <div data-progress="short">
        <div className="rise">
          <h2>Do pedido à produção</h2>
          <p className="mt-3.5 max-w-[600px] md:text-xl/[31px]">
            É assim que uma entrega minha chega em quem usa.<span className="hidden md:inline"> Clique em cada etapa.</span>
          </p>
        </div>
      </div>
      <ZoomPhoto
        src={desk}
        alt="Leonardo de óculos e moletom azul, com um monitor cheio de código atrás"
        caption="Esta é a minha mesa. Postei a foto quando comecei na LBN."
        width={1600}
        height={1480}
        focus="50% 62%"
      />
      <DeliverySteps steps={DELIVERY_STEPS} />
      <div data-progress="short" className="mt-16 md:mt-[88px]">
        <div className="rise">
          <SectionLabel>Fora do código</SectionLabel>
          <ZoomPhoto
            src={badge}
            alt="Mão segurando o crachá do Web Summit Rio com o nome Leonardo Emanuel, na chegada ao evento"
            caption="Meu crachá, chegando ao Web Summit Rio."
            width={1600}
            height={1600}
            focus="50% 45%"
          />
          <ul className="cards">
            {BEYOND_CODE.map(({ title, text, link }) => (
              <li key={title}>
                <h3>{title}</h3>
                <p className="mt-2.5 text-muted">{text}</p>
                {link && (
                  <a href={link.href} className="text-link">
                    {link.label}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
