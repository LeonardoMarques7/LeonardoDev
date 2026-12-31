import { ROUTE_STORY } from "../../content/operation";
import { Story, type StageProps } from "../Story";
import { boxStyle, clamp01, ease, mix, mixBox, type Box } from "../timing";
import { DriverPhone } from "./DriverPhone";
import { BoxPhoto, popIn, Signature, signingProgress } from "./Proof";
import { RouteMap, wholeRoute } from "./RouteMap";
import { flashAt, routeDone, statusAt, STOPS } from "./schedule";

interface Layout {
  width: number;
  height: number;
  margins: { top: number; right: number; bottom: number; left: number };
  markers: number;
  phone: Box;
  card: Box;
  /** A foto e a assinatura abrem grandes e encolhem para o canto. */
  photo: { open: Box; closed: Box; border: number };
  signature: { open: Box; closed: Box };
}

const DESKTOP: Layout = {
  width: 1112,
  height: 600,
  margins: { top: 130, right: 350, bottom: 70, left: 70 },
  markers: 1,
  phone: [822, 34, 262, 532],
  card: [24, 24, 316, 72],
  photo: { open: [70, 56, 660, 500], closed: [24, 450, 170, 128], border: 14 },
  signature: { open: [110, 130, 580, 340], closed: [208, 450, 170, 128] },
};

const PHONE: Layout = {
  width: 350,
  height: 510,
  margins: { top: 200, right: 30, bottom: 180, left: 30 },
  markers: 0.85,
  phone: [188, 218, 148, 280],
  card: [14, 14, 322, 60],
  photo: { open: [10, 82, 330, 260], closed: [14, 84, 82, 70], border: 8 },
  signature: { open: [10, 100, 330, 210], closed: [102, 84, 82, 70] },
};

const VIEWS = new Map([DESKTOP, PHONE].map((layout) => [layout, wholeRoute(layout.width, layout.height, layout.margins)]));

function ProofCards({ time, layout }: { time: number; layout: Layout }) {
  const { photo, signature } = layout;
  const others = STOPS.slice(1);
  return (
    <>
      <div
        className="proof-card"
        style={{ ...boxStyle(mixBox(photo.open, photo.closed, ease(8.3, 9, time))), borderWidth: mix(photo.border, 4, ease(8.3, 9, time)), opacity: clamp01((time - 7.35) / 0.1) }}
      >
        <BoxPhoto stop={0} />
        {others.map((stop, index) => (
          <BoxPhoto key={stop.name} stop={index + 1} style={popIn(time, stop.photo + 0.15)} />
        ))}
      </div>
      <div className="proof-card" style={{ ...boxStyle(mixBox(signature.open, signature.closed, ease(11.3, 12, time))), borderWidth: 4, opacity: ease(8.7, 9, time) }}>
        <span>
          <Signature stop={0} drawn={time < (others[0]?.signature ?? 0) ? signingProgress(time) : 0} />
        </span>
        {others.map((stop, index) => (
          <span key={stop.name} style={popIn(time, stop.signature + 0.05)}>
            {/* Só a assinatura mais recente fica à vista */}
            <Signature stop={index + 1} drawn={time < (others[index + 1]?.signature ?? Infinity) ? 1 : 0} />
          </span>
        ))}
      </div>
      <i className="flash" style={{ opacity: flashAt(time) * 0.5 }} />
    </>
  );
}

export function RouteStage({ time, phone }: StageProps) {
  const layout = phone ? PHONE : DESKTOP;
  const view = VIEWS.get(layout);
  const done = routeDone(time);
  const status = statusAt(time);
  return (
    <div className="ui">
      {view && <RouteMap width={layout.width} height={layout.height} view={view} time={time} done={done} markerScale={layout.markers} />}
      <div className="route-card" style={boxStyle(layout.card)}>
        <span>
          <b>Rota Norte</b>
          <small>Caminhão 5 · 12 itens</small>
        </span>
        <span className="ui-badge" data-tone={status.tone}>
          {status.label}
        </span>
      </div>
      <ProofCards time={time} layout={layout} />
      <DriverPhone box={layout.phone} small={phone} time={time} done={done} />
    </div>
  );
}

export function RouteStory() {
  return (
    <Story
      content={ROUTE_STORY}
      duration={20}
      screens={4.8}
      captionTimes={[
        [1.9, 2.9],
        [5.2, 6.1],
        [18.2, 19.1],
      ]}
      chapters={[
        [0, 2],
        [2, 5.2],
        [5.2, 18.2],
        [18.2, 20],
      ]}
      stills={[0.5, 4, 8.3, 10.95, 19.8]}
    >
      {({ time, phone }) => <RouteStage time={time} phone={phone} />}
    </Story>
  );
}
