import type { ReactNode } from "react";
import { Icon } from "../Icon";
import { TapButton } from "../TapButton";
import { ease, type Box, boxStyle } from "../timing";
import { BoxPhoto, ProofSlots, Signature, signingProgress } from "./Proof";
import { followTruck, RouteMap } from "./RouteMap";
import { currentStop, flashAt, nextStop, screenAt, STOPS, TAPS, type PhoneScreen } from "./schedule";

const ROUTE_KM = 12.4;
const ROUTE_MINUTES = 28;

const SIZES = {
  large: { border: 9, sheet: 146, zoom: 1.15, markers: 1, icon: 18 },
  small: { border: 7, sheet: 98, zoom: 0.95, markers: 0.8, icon: 15 },
};

function Sheet({ shown, children }: { shown: boolean; children: ReactNode }) {
  return <div data-shown={shown || undefined}>{children}</div>;
}

function Camera({ time, shown }: { time: number; shown: boolean }) {
  const focus = ease(5.9, 6.9, time);
  const shot = time >= TAPS.photo;
  // A mão treme um pouco até a foto ser tirada
  const framing = shot ? "scale(1.06)" : `scale(${(1.2 - 0.14 * focus).toFixed(3)}) translate(${(Math.sin(time * 2.1) * 0.8).toFixed(2)}%, ${(Math.cos(time * 1.7) * 0.7).toFixed(2)}%)`;
  return (
    <div className="phone-view phone-camera" data-shown={shown || undefined}>
      <div className="phone-finder">
        <BoxPhoto stop={0} style={{ transform: framing, filter: focus < 1 ? `blur(${((1 - focus) * 5).toFixed(1)}px)` : undefined }} />
        <i />
      </div>
      <b className="phone-pill">
        <span style={{ opacity: 1 - ease(7.5, 7.75, time) }}>Foto do produto</span>
        <span className="phone-saved" style={{ opacity: ease(7.6, 7.9, time) }}>
          <Icon name="check" size={14} />
          Foto salva
        </span>
      </b>
      <div className="phone-shutter">
        <TapButton time={time} at={TAPS.photo} className="shutter" />
      </div>
      <i className="flash" style={{ opacity: flashAt(time) }} />
    </div>
  );
}

export function DriverPhone({ box, small, time, done }: { box: Box; small: boolean; time: number; done: number }) {
  const { border, sheet, zoom, markers, icon } = small ? SIZES.small : SIZES.large;
  const map = { width: box[2] - 2 * border, height: box[3] - 2 * border - sheet + 18 };
  const screen = screenAt(time);
  const is = (...screens: PhoneScreen[]) => screens.includes(screen);
  const stop = STOPS[nextStop(time)];
  const minutes = Math.max(1, Math.round(((stop?.at ?? 1) - done) * ROUTE_MINUTES));
  const kilometers = ((1 - done) * ROUTE_KM).toFixed(1).replace(".", ",");

  return (
    <div className="phone" data-small={small || undefined} style={{ ...boxStyle(box), borderWidth: border }}>
      <RouteMap {...map} view={followTruck(map.width, map.height, done, zoom)} time={time} done={done} markerScale={markers} />
      <b className="phone-pill">{small ? "Rota Norte" : "Rota Norte · 12 itens"}</b>
      <div className="phone-sheet" style={{ height: sheet }}>
        <Sheet shown={is("ready")}>
          <b>{small ? "Sai às 08:15" : "Pronto para sair"}</b>
          {!small && <small>Saída às 08:15, doca 2</small>}
          <TapButton time={time} at={TAPS.start}>
            Iniciar rota
          </TapButton>
        </Sheet>
        <Sheet shown={is("driving")}>
          <small>{stop?.name}</small>
          <b>
            {small ? "Em" : "Chega em"} {minutes} min
          </b>
          <span className="phone-progress">
            <i style={{ width: `${(done * 100).toFixed(1)}%` }} />
          </span>
          {!small && <small>{kilometers} km até o fim da rota</small>}
        </Sheet>
        <Sheet shown={is("arrived", "camera")}>
          <small>Primeira parada</small>
          <b>Você chegou</b>
          {!small && <small>5 itens para entregar</small>}
        </Sheet>
        <Sheet shown={is("resume")}>
          <b className="phone-done">
            <Icon name="check" size={icon} />
            {small ? "Entregue" : "Entrega 1 feita"}
          </b>
          {!small && <small>Foto e assinatura salvas</small>}
          <TapButton time={time} at={TAPS.resume}>
            Seguir viagem
          </TapButton>
        </Sheet>
        <Sheet shown={is("proof")}>
          <b>Parada {currentStop(time) + 1}</b>
          <ProofSlots stop={currentStop(time)} time={time} />
        </Sheet>
        <Sheet shown={is("finished")}>
          <div className="phone-finished">
            <i>
              <Icon name="check" size={icon} />
            </i>
            <span>
              <b>{small ? "Concluída" : "Rota concluída"}</b>
              <small>{small ? "3 entregas" : "3 entregas, 12 itens"}</small>
            </span>
          </div>
        </Sheet>
      </div>
      <Camera time={time} shown={is("camera")} />
      <div className="phone-view phone-sign" data-shown={is("signature") || undefined}>
        <b>Assinatura</b>
        <small>Quem recebeu</small>
        <div className="sign-pad">
          <Signature stop={0} drawn={signingProgress(time)} />
        </div>
        <TapButton time={time} at={TAPS.confirm}>
          Confirmar
        </TapButton>
      </div>
    </div>
  );
}
