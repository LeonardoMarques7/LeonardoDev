import { Icon } from "../Icon";
import { TapButton } from "../TapButton";
import { ease, mix } from "../timing";

const SIGNATURE = "M8 48C20 8 34 4 30 30S14 62 26 60 48 26 54 30 44 56 54 54 70 30 78 34 68 56 80 54 96 20 102 12 92 58 104 54 122 30 130 34 122 56 134 54 152 34 160 36 150 58 166 52 190 38 212 30";
const LINES = [100, 94, 98, 62];
const SIGNING = { start: 17.3, end: 18.4, tap: 19.3 };

/** O contrato é assinado no meio da tela e abre espaço para a maquininha. */
export function Contract({ time, phone }: { time: number; phone: boolean }) {
  if (time < 16.4 || time > 25) return null;
  const aside = ease(19.8, 20.8, time);
  const opacity = ease(16.5, 17.1, time) * (1 - (phone ? ease(19.7, 20.2, time) : ease(24, 24.5, time)));
  const drawn = ease(SIGNING.start, SIGNING.end, time);
  const transform = phone ? `translate(35px, ${(22 + aside * 60).toFixed(1)}px)` : `translate(${mix(341, 626, aside).toFixed(1)}px, ${mix(24, 40, aside).toFixed(1)}px) scale(${mix(1, 0.94, aside).toFixed(4)})`;

  return (
    <div className="contract" style={{ opacity, transform }}>
      <small>Contrato 03</small>
      <b className="contract-title">Contrato de locação</b>
      {LINES.map((width) => (
        <i key={width} style={{ width: `${width}%` }} />
      ))}
      <div className="contract-terms">
        <span>
          <small>Valor</small>
          <b>R$ 24.000</b>
        </span>
        <span>
          <small>Parcelas</small>
          <b>12 de 2.000</b>
        </span>
      </div>
      <div className="contract-signature">
        <div>
          <svg viewBox="0 0 220 70">
            <path d={SIGNATURE} pathLength="1" strokeDashoffset={1 - drawn} />
          </svg>
          {/* O dedo percorre o mesmo traço da assinatura */}
          <i className="ui-finger" style={{ offsetPath: `path("${SIGNATURE}")`, offsetDistance: `${(drawn * 100).toFixed(1)}%`, opacity: ease(17, 17.25, time) * (1 - ease(18.4, 18.6, time)) }} />
        </div>
        <small>Assinatura</small>
      </div>
      <div className="contract-action">
        <TapButton time={time} at={SIGNING.tap}>
          Assinar
        </TapButton>
        <span className="contract-signed" data-shown={time > SIGNING.tap + 0.05 || undefined}>
          <Icon name="check" size={18} />
          Assinado
        </span>
      </div>
    </div>
  );
}
