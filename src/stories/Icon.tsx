const PATHS = {
  check: "m5 12.5 4.5 4.5L19 7.5",
  server: "M4 5h16v6H4zM4 13h16v6H4zM8 8v.1M8 16v.1",
  chart: "M4 19V5M4 19h16M8 15l4-5 3 3 5-6",
  bars: "M4 20h16M7 16v-5M12 16V6M17 16v-8",
  clock: "M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0zM12 8v4l3 2",
  receipt: "M5 4h14v16l-3-2-2 2-2-2-2 2-2-2-3 2zM9 9h6M9 13h6",
  document: "M6 3h9l4 4v14H6zM9 11h7M9 15h7",
  card: "M3 6h18v12H3zM3 10.5h18M7 14.5h3",
  calendar: "M4 6h16v14H4zM4 10.5h16M8 3.5v4M16 3.5v4",
  camera: "M3 8h4l2-3h6l2 3h4v11H3zM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z",
  pen: "M4 20l1-4L16.5 4.5l3 3L8 19zM13 20h7",
  contactless: "M6 9.5a5 5 0 0 1 0 5M9.5 7a9 9 0 0 1 0 10M13 4.5a13 13 0 0 1 0 15",
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 17 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}

/** Menu lateral escuro das telas de sistema. */
export function SideMenu({ icons }: { icons: readonly IconName[] }) {
  return (
    <div className="ui-side">
      {icons.map((name) => (
        <i key={name}>
          <Icon name={name} />
        </i>
      ))}
    </div>
  );
}
