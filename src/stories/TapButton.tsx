import type { CSSProperties, ReactNode } from "react";
import { clamp01, ease } from "./timing";

interface TapButtonProps {
  time: number;
  /** Momento do toque, em segundos. */
  at: number;
  className?: string;
  children?: ReactNode;
}

/** Botão que recebe um toque: o dedo chega, aperta, o botão afunda e a onda se espalha. */
export function TapButton({ time, at, className = "ui-button", children }: TapButtonProps) {
  const since = time - at;
  const press = ease(-0.12, 0, since) * (1 - ease(0.08, 0.3, since));
  const away = 1 - ease(-0.75, -0.15, since);
  const ripple = since > 0 && since < 0.6 ? (1 - clamp01(since / 0.6)) * 0.5 : 0;

  return (
    <span className="ui-tap">
      <span className={className} style={{ transform: `scale(${(1 - 0.07 * press).toFixed(3)})`, "--ripple": clamp01(since / 0.55), "--ripple-opacity": ripple } as CSSProperties}>
        <i />
        {children && <span>{children}</span>}
      </span>
      <i
        className="ui-finger"
        style={{ opacity: ease(-0.8, -0.5, since) * (1 - ease(0.2, 0.48, since)), transform: `translate(${(away * 34).toFixed(1)}px, ${(away * 54).toFixed(1)}px) scale(${(1 - 0.28 * press).toFixed(3)})` }}
      />
    </span>
  );
}
