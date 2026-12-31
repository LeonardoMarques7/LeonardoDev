import { useEffect, useState } from "react";
import { TELEMETRY_STORY } from "../../content/operation";
import { SideMenu } from "../Icon";
import { Story, type StageProps } from "../Story";
import { ease } from "../timing";
import { cpuAt, MACHINES, phaseAt, TROUBLED, type Machine, type Phase } from "./machines";

const TABS = ["Agora", "Histórico", "Avisos"];
const SUMMARY: Record<Phase, string> = { normal: "6 saudáveis", alert: "1 para olhar", recovered: "6 saudáveis" };
const TROUBLED_NOTE: Record<Phase, string> = { normal: "Tudo certo", alert: "Alto desde 09:42", recovered: "Voltou às 09:48" };
const EVENTS = [
  { at: 2.6, hour: "09:42", text: "agenda-01 saiu do normal" },
  { at: 6.2, hour: "09:47", text: "Serviço reiniciado" },
  { at: 6.8, hour: "09:48", text: "Voltou ao normal" },
];

function Meter({ value, className }: { value: number; className?: string }) {
  return (
    <span className={`machine-meter ${className ?? ""}`}>
      <i>
        <u style={{ width: `${value.toFixed(1)}%` }} />
      </i>
      <b>{Math.round(value)}%</b>
    </span>
  );
}

function MachineRow({ machine, index, cpu, phase, phone }: { machine: Machine; index: number; cpu: number; phase: Phase; phone: boolean }) {
  const troubled = index === TROUBLED;
  const alert = troubled && phase === "alert";
  const status = (
    <span className="ui-badge" data-tone={alert ? "warn" : "good"}>
      {alert ? "Monitorar" : "Saudável"}
    </span>
  );
  // Em alerta, a máquina sobe para o topo e as que estavam acima descem uma linha
  const shift = phase !== "alert" ? 0 : troubled ? -TROUBLED : index < TROUBLED ? 1 : 0;

  return (
    <div className="machine-row" data-alert={alert || undefined} style={{ transform: `translateY(${shift * 100}%)`, zIndex: troubled ? 1 : 0 }}>
      <span>
        <b>{machine.name}</b>
        <small>{phone && alert ? "desde 09:42" : machine.place}</small>
      </span>
      {!phone && <span>{status}</span>}
      <Meter value={cpu} className="machine-cpu" />
      {phone ? (
        status
      ) : (
        <>
          <Meter value={machine.memory} />
          <Meter value={machine.disk} />
          <b className="machine-note" data-phase={troubled ? phase : undefined}>
            {troubled ? TROUBLED_NOTE[phase] : "Tudo certo"}
          </b>
        </>
      )}
    </div>
  );
}

export function TelemetryStage({ time, phone, drift }: StageProps & { drift: number }) {
  const phase = phaseAt(time);
  // A câmera aproxima da linha com problema; no celular, desce até o registro
  const near = ease(2, 4, time) * (1 - ease(6, 8, time));
  const down = ease(6, 8, time);
  const camera = phone ? `translateY(${(-126 * down).toFixed(1)}px)` : `translate(${(-204 * near).toFixed(1)}px, ${(-56 * near).toFixed(1)}px) scale(${(1 + 0.21 * near).toFixed(4)})`;

  return (
    <div className="ui ui-screen" style={{ transform: camera }}>
      {!phone && <SideMenu icons={["server", "chart", "clock", "receipt"]} />}
      <div className="ui-page">
        <div className="ui-title">
          <b>Máquinas</b>
          {!phone && (
            <span className="ui-badge" data-tone={phase === "alert" ? "warn" : "good"}>
              {SUMMARY[phase]}
            </span>
          )}
        </div>
        <div className="ui-tabs">
          {TABS.map((tab) => (
            <span key={tab}>{tab}</span>
          ))}
        </div>
        <div className="machine-table">
          <div className="machine-row machine-head">
            {(phone ? ["Máquina", "Processador", "Estado"] : ["Máquina", "Estado", "Processador", "Memória", "Disco", "Observação"]).map((label) => (
              <span key={label}>{label}</span>
            ))}
          </div>
          {MACHINES.map((machine, index) => (
            <MachineRow key={machine.name} machine={machine} index={index} cpu={cpuAt(index, time, drift)} phase={phase} phone={phone} />
          ))}
        </div>
        {phone && (
          <div className="machine-log">
            {EVENTS.map(({ at, hour, text }) => (
              <span key={hour} data-shown={time > at || undefined}>
                <b>{hour}</b>
                {text}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/** Os números oscilam um pouco sozinhos enquanto a tela está à vista. */
function LiveTelemetry({ running, ...stage }: StageProps & { running: boolean }) {
  const [drift, setDrift] = useState(0);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setDrift((value) => value + 0.0045), 250);
    return () => clearInterval(timer);
  }, [running]);
  return <TelemetryStage {...stage} drift={drift} />;
}

export function TelemetryStory() {
  return (
    <Story
      content={TELEMETRY_STORY}
      duration={10}
      screens={3.4}
      captionTimes={[
        [2, 4],
        [6, 8],
      ]}
      chapters={[
        [0, 3],
        [3, 7],
        [7, 10],
      ]}
      stills={[0, 5, 10]}
    >
      {({ visible, calm, ...stage }) => <LiveTelemetry {...stage} running={visible && !calm} />}
    </Story>
  );
}
