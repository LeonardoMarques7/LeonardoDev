import portrait from "../images/portrait.webp";
import { PROFILE } from "../content/profile";
import { ContactLinks } from "./ContactLinks";
import { PhotoCard } from "./PhotoCard";

export function Hero() {
  return (
    <div className="mb-[72px] grid gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)]">
      <div className="flex flex-col justify-end rounded-card bg-white p-[clamp(26px,5vw,64px)]">
        <h1>{PROFILE.name}</h1>
        <p className="mt-6 max-w-[580px] text-[21px]/[33px]">{PROFILE.bio}</p>
        <ContactLinks className="mt-[22px]" />
      </div>
      <PhotoCard
        src={portrait}
        alt="Leonardo ao ar livre no Web Summit Rio, com o crachá do evento no pescoço"
        caption={PROFILE.portraitCaption}
        width={700}
        height={875}
        ratio="aspect-[4/5]"
        priority
      />
    </div>
  );
}
