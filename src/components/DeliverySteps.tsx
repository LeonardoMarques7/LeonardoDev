import { useState } from "react";
import type { DeliveryStep } from "../content/types";

const stateOf = (index: number, current: number) => (index === current ? "current" : index < current ? "done" : "next");

/** No computador, uma etapa por vez. No celular, todas em uma linha vertical, sem precisar tocar. */
export function DeliverySteps({ steps }: { steps: readonly DeliveryStep[] }) {
  const [current, setCurrent] = useState(0);

  return (
    <>
      <div role="group" aria-label="Etapas de uma entrega" className="mt-11 hidden grid-cols-6 md:grid">
        {steps.map(({ label }, index) => (
          <button key={label} type="button" className="step" data-state={stateOf(index, current)} aria-pressed={index === current} onClick={() => setCurrent(index)}>
            <i aria-hidden="true" className="step-dot" />
            {label}
          </button>
        ))}
      </div>
      <div aria-live="polite" className="mt-8 md:mt-7 md:grid">
        {steps.map(({ label, title, text }, index) => (
          <div key={label} className="step-panel" data-active={index === current}>
            <h3 className="md:text-[clamp(28px,3.6vw,44px)]/[1.12] md:tracking-[-.04em]">{title}</h3>
            <p className="mt-1 max-w-[640px] text-muted md:mt-3 md:text-xl/[31px]">{text}</p>
          </div>
        ))}
      </div>
    </>
  );
}
