import { memo } from "react";
import { BOUNDS, GROUND, ROAD, truckAt } from "./road";
import { STOPS } from "./schedule";

/** Parte do mapa que aparece: canto superior esquerdo e aumento. */
export interface MapView {
  x: number;
  y: number;
  zoom: number;
}

export interface MapMargins {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/** Enquadra a rota inteira, com as margens livres para os cartões. */
export function wholeRoute(width: number, height: number, { top, right, bottom, left }: MapMargins): MapView {
  const room = { width: width - left - right, height: height - top - bottom };
  const zoom = Math.min(room.width / (BOUNDS.right - BOUNDS.left), room.height / (BOUNDS.bottom - BOUNDS.top));
  return {
    x: (BOUNDS.left + BOUNDS.right) / 2 - (left + room.width / 2) / zoom,
    y: (BOUNDS.top + BOUNDS.bottom) / 2 - (top + room.height / 2) / zoom,
    zoom,
  };
}

/** Enquadra o caminhão no centro. */
export function followTruck(width: number, height: number, done: number, zoom: number): MapView {
  const [x, y] = truckAt(done).position;
  return { x: x - width / 2 / zoom, y: y - height / 2 / zoom, zoom };
}

const DEPOT = truckAt(0).position;
const PINS = STOPS.map(({ at }) => truckAt(at).position);

// As ruas não mudam: desenha uma vez só
const Ground = memo(function Ground() {
  return (
    <>
      <rect x="-1500" y="-1500" width="5000" height="5000" fill="#e9ebe6" />
      <path d={GROUND.parks} fill="#cfe3c8" />
      <g fill="none" stroke="#fff">
        <path d={GROUND.river} stroke="#bcd6ee" strokeWidth="58" strokeLinejoin="round" />
        <path d={GROUND.streets} strokeWidth="13" />
        <path d={GROUND.avenues} strokeWidth="25" />
        <path d={GROUND.diagonal} strokeWidth="18" />
      </g>
    </>
  );
});

interface RouteMapProps {
  width: number;
  height: number;
  view: MapView;
  time: number;
  done: number;
  /** Tamanho dos marcadores e da linha na tela. */
  markerScale: number;
}

export function RouteMap({ width, height, view, time, done, markerScale }: RouteMapProps) {
  const { position, angle, trail } = truckAt(done);
  const size = markerScale / view.zoom;
  const at = ([x, y]: readonly [number, number]) => `translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${size.toFixed(4)})`;

  return (
    <svg className="route-map" width={width} height={height} viewBox={[view.x, view.y, width / view.zoom, height / view.zoom].map((value) => value.toFixed(2)).join(" ")}>
      <Ground />
      <g fill="none" strokeWidth={8 * size} strokeLinecap="round" strokeLinejoin="round">
        <path d={ROAD} stroke="#9db7f3" />
        <path d={trail} stroke="#1d4fd7" />
      </g>
      <g transform={at(DEPOT)}>
        <rect x="-15" y="-15" width="30" height="30" rx="9" fill="#141414" stroke="#fff" strokeWidth="3" />
        <path d="M-7 6V-3L0-8L7-3V6M-3 6V0H3V6" fill="none" stroke="#fc0" strokeWidth="2.2" strokeLinejoin="round" />
      </g>
      {PINS.map((pin, index) => (
        <g key={index} transform={at(pin)} className="route-pin" data-done={time >= (STOPS[index]?.signature ?? Infinity) || undefined}>
          <circle r="5" fill="#1d4fd7" stroke="#fff" strokeWidth="2" />
          <path d="M0-15C-9-25-14-30-14-37A14 14 0 0 1 14-37C14-30 9-25 0-15Z" strokeWidth="3" strokeLinejoin="round" />
          <text y="-32" textAnchor="middle" fontWeight="600" fontSize="14">
            {index + 1}
          </text>
        </g>
      ))}
      <g transform={at(position)}>
        <circle className="route-pulse" r="30" fill="#1d4fd7" fillOpacity=".16" />
        <g transform={`rotate(${angle.toFixed(1)})`} stroke="#fff" strokeWidth="3">
          <rect x="-23" y="-11" width="33" height="22" rx="3.5" fill="#1d4fd7" />
          <rect x="11" y="-10" width="14" height="20" rx="5" fill="#12307f" />
        </g>
      </g>
    </svg>
  );
}
