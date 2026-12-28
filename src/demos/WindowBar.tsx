/** Barra de endereço da janela, que leva ao projeto. */
export function WindowBar({ address, href }: { address: string; href: string }) {
  return (
    <a
      href={href}
      className="group flex min-h-11 items-center gap-[7px] border-0 border-b border-solid border-frame bg-white px-3.5 text-sm/5 text-[#3b4660] no-underline"
      aria-label={`Abrir ${address}`}
    >
      {[0, 1, 2].map((dot) => (
        <span key={dot} aria-hidden="true" className="size-2.5 flex-none rounded-full bg-[#cfd6e4]" />
      ))}
      <span className="ml-2 min-w-0 flex-1 truncate group-hover:underline">{address}</span>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M7 17 17 7M9 7h8v8" />
      </svg>
    </a>
  );
}
