import { useState, type ReactNode } from "react";
import type { DeliveryStep } from "../content/types";

const stateOf = (index: number, current: number) => (index === current ? "current" : index < current ? "done" : "next");

interface DeliveryStepsProps {
  steps: readonly DeliveryStep[];
  /** Foto ao lado do texto da etapa. */
  photo: ReactNode;
}

export function DeliverySteps({ steps, photo }: DeliveryStepsProps) {
  const [current, setCurrent] = useState(0);

  return (
    <>
      <div role="group" aria-label="Etapas de uma entrega" className="mt-11 grid grid-cols-3 gap-y-3.5 md:grid-cols-6">
        {steps.map(({ label }, index) => (
          <button key={label} type="button" className="step" data-state={stateOf(index, current)} aria-pressed={index === current} onClick={() => setCurrent(index)}>
            <i aria-hidden="true" className="step-dot" />
            {label}
          </button>
        ))}
      </div>
      <div className="mt-11 grid items-center gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
        <div aria-live="polite" className="grid lg:order-2">
          {steps.map(({ label, title, text }, index) => (
            <div key={label} className="step-panel" data-active={index === current}>
              <h3 className="text-[clamp(28px,3.6vw,44px)]/[1.12] tracking-[-.04em]">{title}</h3>
              <p className="mt-3 max-w-[640px] text-xl/[31px] text-muted">{text}</p>
            </div>
          ))}
        </div>
        {photo}
      </div>
    </>
  );
}
