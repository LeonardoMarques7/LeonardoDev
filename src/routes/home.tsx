import { useRef } from "react";
import { AboutSection } from "../components/AboutSection";
import { ContactFooter } from "../components/ContactFooter";
import { Hero } from "../components/Hero";
import { MobileTabs } from "../components/MobileTabs";
import { OtherProjects } from "../components/OtherProjects";
import { SiteNav } from "../components/SiteNav";
import { Timeline } from "../components/Timeline";
import { WorkSection } from "../components/WorkSection";
import { LINKS } from "../content/links";
import { PROFILE, SITE_URL } from "../content/profile";
import { useScrollProgress } from "../scroll/useScrollProgress";

const TITLE = `${PROFILE.name} · ${PROFILE.role}`;
const OG_IMAGE = `${SITE_URL}/og.jpg`;

export function meta() {
  return [
    { title: TITLE },
    { name: "description", content: PROFILE.bio },
    { property: "og:type", content: "website" },
    { property: "og:locale", content: "pt_BR" },
    { property: "og:url", content: SITE_URL },
    { property: "og:title", content: TITLE },
    { property: "og:description", content: PROFILE.bio },
    { property: "og:image", content: OG_IMAGE },
    { name: "twitter:card", content: "summary_large_image" },
    { tagName: "link", rel: "canonical", href: `${SITE_URL}/` },
    {
      "script:ld+json": {
        "@context": "https://schema.org",
        "@type": "Person",
        name: PROFILE.name,
        jobTitle: PROFILE.role,
        url: SITE_URL,
        image: OG_IMAGE,
        sameAs: [LINKS.linkedin, LINKS.github],
      },
    },
  ];
}

export default function Home() {
  const page = useRef<HTMLDivElement>(null);
  useScrollProgress(page);

  return (
    <div ref={page} id="topo">
      <a href="#linha" className="absolute left-4 top-2 z-30 min-h-11 inline-flex items-center -translate-y-20 rounded-full bg-brand-deep px-5 py-2 font-semibold text-white focus:translate-y-0">
        Ir para o conteúdo
      </a>
      <SiteNav />
      <main>
        <Hero />
        <Timeline />
        <OtherProjects />
        <WorkSection />
        <AboutSection />
      </main>
      <ContactFooter />
      <MobileTabs />
    </div>
  );
}
