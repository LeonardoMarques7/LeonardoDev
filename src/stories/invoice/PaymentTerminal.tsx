import { Icon } from "../Icon";
import { clamp01, ease, formatAmount, mix } from "../timing";
import terminal from "./images/terminal.webp";
import { currentPayment, PAYMENTS } from "./purchases";

interface PaymentTerminalProps {
  time: number;
  phone: boolean;
  scale: number;
  /** Deslocamento lateral, para dividir a cena com o contrato. */
  shift: number;
  opacity: number;
}

/** O celular chega, encosta, espera a aprovação e se afasta um pouco; a maquininha imprime o comprovante. */
export function PaymentTerminal({ time, phone, scale, shift, opacity }: PaymentTerminalProps) {
  const { payment, index } = currentPayment(time);
  const next = PAYMENTS[index + 1]?.at ?? Infinity;
  const { at, store, amount } = payment;
  const touching = ease(at - 1.3, at - 0.15, time) * (1 - 0.3 * ease(at + 1, at + 1.8, time)) * (next === Infinity ? 1 : 1 - ease(next - 2.9, next - 2.35, time));
  const printed = ease(at + 0.7, at + 1.7, time);
  const price = `R$ ${formatAmount(amount)}`;

  return (
    <div className="terminal" data-paid={time > at + 0.35 || undefined} data-small={phone || undefined} style={{ opacity, transform: `translateX(${shift.toFixed(1)}px) scale(${scale.toFixed(4)})` }}>
      <i className="terminal-shadow" />
      <div className="terminal-receipt" style={{ opacity: printed > 0 ? 1 - ease(at + 2.4, at + 2.8, time) : 0 }}>
        <div style={{ transform: `translateY(${((1 - printed) * 100).toFixed(1)}%)` }}>
          <b>COMPROVANTE</b>
          <span>{store}</span>
          <hr />
          <p>
            <span>Crédito</span>
            <b>{price}</b>
          </p>
          <p>
            <span>Aproximação</span>
            <b>ok</b>
          </p>
        </div>
      </div>
      <div className="terminal-body">
        <img src={terminal} alt="" width={474} height={960} loading="lazy" />
        <div className="terminal-screen">
          <div className="before-pay">
            <small>{store}</small>
            <b>{price}</b>
            <Icon name="contactless" size={44} />
            <span>Aproxime</span>
          </div>
          <div className="after-pay">
            <Icon name="check" size={46} />
            <span>Aprovado</span>
          </div>
        </div>
      </div>
      <div className="terminal-waves">
        {[0, 1, 2].map((wave) => {
          const x = clamp01((time - at + 0.15 - wave * 0.16) / 0.9);
          return <i key={wave} style={{ transform: `scale(${(0.25 + x * 1.1).toFixed(3)})`, opacity: x > 0 && x < 1 ? (1 - x) * 0.95 : 0 }} />;
        })}
      </div>
      <div className="wallet" style={{ transform: `translate(${mix(70, -36, touching).toFixed(1)}px, ${mix(150, -6, touching).toFixed(1)}px) rotate(${mix(7, -10, touching).toFixed(2)}deg)` }}>
        <div>
          <div className="wallet-card">
            Cartão
            <Icon name="contactless" size={22} />
            <small>•••• 0000</small>
          </div>
          <div className="wallet-status before-pay">
            <Icon name="contactless" size={54} />
            <span>Aproxime</span>
          </div>
          <div className="wallet-status after-pay">
            <i>
              <Icon name="check" size={44} />
            </i>
            <span>Pago</span>
            <b>{price}</b>
            <small>{store}</small>
          </div>
        </div>
      </div>
    </div>
  );
}
