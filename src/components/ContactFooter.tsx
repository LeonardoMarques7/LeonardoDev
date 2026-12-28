import { ContactLinks } from "./ContactLinks";

export function ContactFooter() {
  return (
    <footer id="contato" data-progress="short" className="shell pb-32 pt-16 md:py-28 md:text-center">
      <div className="rise">
        <h2 className="md:text-[clamp(44px,7vw,88px)]">Vamos conversar.</h2>
        <ContactLinks className="footer-links mt-7 md:justify-center md:text-xl" />
      </div>
    </footer>
  );
}
