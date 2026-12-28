import portrait from "../images/portrait.webp";
import { PROFILE } from "../content/profile";
import { ContactLinks } from "./ContactLinks";
import { ZoomPhoto } from "./ZoomPhoto";

export function Hero() {
  return (
    <div id="inicio">
      <header className="shell pt-20 md:pt-24 md:text-center">
        <h1>{PROFILE.name}</h1>
        <p className="mt-[18px] max-w-[640px] text-lg/[27px] md:mx-auto md:mt-7 md:text-[22px]/[34px]">{PROFILE.bio}</p>
        <ContactLinks className="hero-links mt-3 md:mt-4 md:justify-center" />
      </header>
      <div className="shell pb-8 md:pb-[72px]">
        <ZoomPhoto
          src={portrait}
          alt="Leonardo ao ar livre no Web Summit Rio, com o crachá do evento no pescoço"
          caption={PROFILE.portraitCaption}
          width={1600}
          height={2130}
          focus="50% 36%"
          priority
        />
      </div>
    </div>
  );
}
