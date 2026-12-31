import type { CSSProperties } from "react";
import { Icon } from "../Icon";
import { clamp01, ease, snap } from "../timing";
import box1 from "./images/box-1.webp";
import box2 from "./images/box-2.webp";
import box3 from "./images/box-3.webp";
import { STOPS } from "./schedule";

const PHOTOS = [box1, box2, box3];
// Rabiscos inventados, um por parada
const SIGNATURES = [
  "M8 44C14 20 26 7 30 13C34 22 18 50 22 54C28 58 40 30 46 32C50 34 42 49 48 49C54 49 58 34 64 34C68 36 60 51 68 49C78 45 84 14 92 10C98 10 84 55 90 55C96 53 102 38 110 38C114 40 106 51 114 51C126 49 140 41 162 28",
  "M10 18C26 8 42 10 40 24C38 38 14 40 12 52C14 60 34 54 46 42C52 34 60 32 58 42C58 52 66 48 72 38C78 32 84 34 80 44C80 52 92 46 98 36C102 30 108 34 106 42C106 54 128 44 158 40",
  "M12 52C18 30 24 12 28 12C34 14 34 44 38 46C44 44 50 14 56 12C60 16 56 50 62 52C70 50 74 36 82 36C88 38 78 50 86 50C96 48 98 34 106 34C110 38 104 48 112 48C124 48 130 20 138 18C144 24 128 54 160 44",
];

export function BoxPhoto({ stop, style }: { stop: number; style?: CSSProperties }) {
  return <img src={PHOTOS[stop]} alt="" width={640} height={480} loading="lazy" style={style} />;
}

/** `drawn` diz quanto do traço já apareceu, de 0 a 1. */
export function Signature({ stop, drawn = 1 }: { stop: number; drawn?: number }) {
  return (
    <svg className="proof-signature" viewBox="0 0 172 64">
      <path d={SIGNATURES[stop]} pathLength="1" strokeDasharray="1" strokeDashoffset={1 - drawn} opacity={drawn > 0 ? 1 : 0} />
    </svg>
  );
}

/** Quanto da primeira assinatura, feita ao vivo, já foi traçado. */
export const signingProgress = (time: number) => 0.65 * ease(9, 10.6, time) + 0.35 * clamp01((time - 9) / 1.6);

/** Algo que aparece com um pulinho a partir de `at`. */
export function popIn(time: number, at: number): CSSProperties {
  return { opacity: clamp01((time - at) / 0.18), transform: `scale(${(0.5 + 0.5 * snap(at, at + 0.5, time)).toFixed(3)})` };
}

/** Foto e assinatura de uma parada: espaços vazios que se preenchem. */
export function ProofSlots({ stop, time }: { stop: number; time: number }) {
  const { photo, signature } = STOPS[stop] ?? { photo: Infinity, signature: Infinity };
  return (
    <span className="proof-slots">
      <span>
        <Icon name="camera" size={16} />
        <span style={popIn(time, photo + 0.15)}>
          <BoxPhoto stop={stop} />
        </span>
      </span>
      <span>
        <Icon name="pen" size={16} />
        <span style={popIn(time, signature + 0.05)}>
          <Signature stop={stop} />
        </span>
      </span>
    </span>
  );
}
