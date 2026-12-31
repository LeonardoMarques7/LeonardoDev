import { INVOICE_STORY } from "../../content/operation";
import { Icon, SideMenu } from "../Icon";
import { Story, type StageProps } from "../Story";
import { boxStyle, ease, formatAmount, mix, mixBox, type Box } from "../timing";
import { Contract } from "./Contract";
import gasStation from "./images/gas-station.webp";
import office from "./images/office.webp";
import partsStore from "./images/parts-store.webp";
import { InvoiceTable } from "./InvoiceTable";
import { PaymentTerminal } from "./PaymentTerminal";
import { currentPayment, shrunk } from "./purchases";

interface Layout {
  counter: { open: Box; closed: Box };
  invoice: Box;
  terminalScale: { open: number; closed: number };
  /** Caminho do valor que sai da maquininha e entra na tabela. */
  chip: { from: readonly [number, number]; to: readonly [number, number] };
}

const DESKTOP: Layout = {
  counter: { open: [0, 0, 1112, 600], closed: [716, 12, 384, 576] },
  invoice: [76, 10, 628, 580],
  terminalScale: { open: 0.86, closed: 0.8 },
  chip: { from: [760, 60], to: [96, 118] },
};

const PHONE: Layout = {
  counter: { open: [0, 0, 350, 510], closed: [8, 8, 334, 226] },
  invoice: [8, 242, 334, 260],
  terminalScale: { open: 0.7, closed: 0.42 },
  chip: { from: [60, 20], to: [18, 326] },
};

// Cada lugar entra por cima do anterior
const PLACES = [
  { photo: partsStore, start: -1, end: 0 },
  { photo: gasStation, start: 7.5, end: 8 },
  { photo: office, start: 15.6, end: 16.1 },
];

function FlyingAmount({ time, chip }: { time: number; chip: Layout["chip"] }) {
  const { payment } = currentPayment(time);
  const flight = ease(payment.at + 3.1, payment.at + 4.1, time);
  const x = mix(chip.from[0], chip.to[0], flight);
  const y = mix(chip.from[1], chip.to[1], flight) - Math.sin(Math.PI * flight) * 30;
  const opacity = Math.min(ease(payment.at + 3, payment.at + 3.2, time), 1 - ease(payment.at + 4.05, payment.at + 4.25, time));
  return (
    <div className="flying-amount" style={{ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`, opacity }}>
      <Icon name={payment.icon} />
      <b>{payment.short}</b>
      <b>{formatAmount(payment.amount)}</b>
    </div>
  );
}

export function InvoiceStage({ time, phone }: StageProps) {
  const layout = phone ? PHONE : DESKTOP;
  const small = shrunk(time);
  // Enquanto o contrato é assinado, a maquininha sai de cena; depois divide o espaço com ele
  const terminalOpacity = time < 15.9 ? 1 - ease(15.3, 15.8, time) : ease(phone ? 20 : 19.8, 20.7, time);
  const terminalShift = time > 16 && !phone ? -270 * (1 - ease(24.2, 25.3, time)) : 0;

  return (
    <div className="ui">
      {!phone && <SideMenu icons={["bars", "document", "card", "calendar"]} />}
      <InvoiceTable box={layout.invoice} time={time} phone={phone} />
      <div className="counter" style={{ ...boxStyle(mixBox(layout.counter.open, layout.counter.closed, small)), borderRadius: small * 20 }}>
        {PLACES.map(({ photo, start, end }) => (
          <img key={photo} src={photo} alt="" width={1200} height={650} loading="lazy" style={{ opacity: ease(start, end, time) }} />
        ))}
        <PaymentTerminal time={time} phone={phone} scale={mix(layout.terminalScale.open, layout.terminalScale.closed, small)} shift={terminalShift} opacity={terminalOpacity} />
      </div>
      <Contract time={time} phone={phone} />
      <FlyingAmount time={time} chip={layout.chip} />
    </div>
  );
}

export function InvoiceStory() {
  return (
    <Story
      content={INVOICE_STORY}
      duration={30}
      screens={7.2}
      captionTimes={[
        [4.4, 5.4],
        [8.1, 9.1],
        [16.2, 17.2],
        [26.4, 27.4],
      ]}
      chapters={[
        [0, 8],
        [8, 16.2],
        [16.2, 28.2],
      ]}
      stills={[7.2, 15, 29.5]}
    >
      {({ time, phone }) => <InvoiceStage time={time} phone={phone} />}
    </Story>
  );
}
