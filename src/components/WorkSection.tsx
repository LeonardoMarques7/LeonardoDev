import { BEYOND_CODE, DELIVERY_STEPS } from "../content/work";
import badge from "../images/badge.webp";
import desk from "../images/desk.webp";
import { DeliverySteps } from "./DeliverySteps";
import { PhotoCard } from "./PhotoCard";
import { SectionLabel } from "./SectionLabel";

export function WorkSection() {
  return (
    <section id="trabalho" className="shell pb-28 pt-[104px]">
      <div data-progress="short">
        <div className="rise">
          <h2>Do pedido à produção</h2>
          <p className="mt-3.5 max-w-[600px] text-xl/[31px]">É assim que uma entrega minha chega em quem usa. Clique em cada etapa.</p>
        </div>
      </div>
      <DeliverySteps
        steps={DELIVERY_STEPS}
        photo={
          <PhotoCard
            src={desk}
            alt="Leonardo de óculos e moletom azul, com um monitor cheio de código atrás"
            caption="Esta é a minha mesa. Postei a foto quando comecei na LBN."
            width={800}
            height={740}
            ratio="aspect-square"
          />
        }
      />
      <div data-progress="short" className="mt-[104px]">
        <div className="rise">
          <SectionLabel>Fora do código</SectionLabel>
          <div className="mt-[22px] grid items-center gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
            <PhotoCard
              src={badge}
              alt="Mão segurando o crachá do Web Summit Rio com o nome Leonardo Emanuel, na chegada ao evento"
              caption="Meu crachá, chegando ao Web Summit Rio."
              width={800}
              height={800}
              ratio="aspect-square"
              className="lg:order-2"
            />
            <div className="grid gap-8">
              {BEYOND_CODE.map(({ title, text, link }) => (
                <div key={title}>
                  <h3>{title}</h3>
                  <p className="mt-2.5 max-w-[640px] text-muted">{text}</p>
                  {link && (
                    <a href={link.href} className="text-link">
                      {link.label}
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
