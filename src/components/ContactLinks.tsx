import { CONTACTS } from "../content/profile";

export function ContactLinks({ className = "" }: { className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-x-6 gap-y-1 ${className}`}>
      {CONTACTS.map(({ label, href }) => (
        <li key={href}>
          <a href={href} className="text-link">
            {label}
          </a>
        </li>
      ))}
    </ul>
  );
}
