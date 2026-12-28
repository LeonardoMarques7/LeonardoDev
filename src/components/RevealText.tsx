import type { CSSProperties } from "react";

/** Frase que acende palavra por palavra conforme a rolagem. */
export function RevealText({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <span data-progress="long">
      {words.map((word, index) => (
        <span key={`${index}-${word}`} className="reveal-word" style={{ "--i": (index / words.length).toFixed(3) } as CSSProperties}>
          {word}{" "}
        </span>
      ))}
    </span>
  );
}
