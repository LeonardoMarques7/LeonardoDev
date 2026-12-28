import { ContactLinks } from "./ContactLinks";

export function ContactFooter() {
  return (
    <footer id="contato" data-progress="short" className="shell py-28">
      <div className="rise">
        <h2 className="text-[clamp(44px,7vw,88px)]">Vamos conversar.</h2>
        <ContactLinks className="mt-7 text-xl" />
      </div>
    </footer>
  );
}
