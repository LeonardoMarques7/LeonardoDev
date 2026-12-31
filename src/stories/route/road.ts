import { clamp01, mix } from "../timing";

export type Point = readonly [x: number, y: number];

// Mapa inventado: ruas em grade, levemente giradas
const TILT = -0.14;
const CORNER = 26;

const tilt = ([x, y]: Point): Point => [x * Math.cos(TILT) - y * Math.sin(TILT), x * Math.sin(TILT) + y * Math.cos(TILT)];
const format = ([x, y]: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`;
export const pathOf = (points: readonly Point[]) => `M${points.map(format).join("L")}`;
const street = (...points: Point[]) => pathOf(points.map(tilt));
const block = (left: number, right: number, top: number, bottom: number) => `${street([left, top], [right, top], [right, bottom], [left, bottom])}Z`;

const COLUMNS = [-890, -760, -640, -490, -350, -220, -60, 90, 230, 370, 520, 660, 800, 950, 1090, 1230, 1350, 1490, 1640, 1770, 1900, 2050, 2190];
const ROWS = [-820, -700, -570, -450, -320, -180, -50, 80, 190, 310, 430, 550, 670, 790, 900, 1020, 1150, 1280, 1400, 1530, 1660, 1780];
const AVENUES = { columns: [-220, 520, 1230, 1900], rows: [-320, 190, 670, 1150] };

function streets(wide: boolean): string {
  const columns = COLUMNS.filter((x) => AVENUES.columns.includes(x) === wide).map((x) => street([x, -900], [x, 1900]));
  const rows = ROWS.filter((y) => AVENUES.rows.includes(y) === wide).map((y) => street([-960, y], [2260, y]));
  return [...columns, ...rows].join("");
}

export const GROUND = {
  parks: [block(520, 800, 550, 670), block(950, 1230, 430, 670), block(-60, 230, 190, 430), block(1350, 1640, -50, 190), block(230, 520, -320, -50)].join(""),
  river: street([-900, 1010], [-200, 930], [300, 960], [700, 850], [1000, 880], [1400, 760], [2250, 820]),
  streets: streets(false),
  avenues: streets(true),
  diagonal: street([-300, 1300], [370, 550], [950, -100], [1300, -500]),
};

/** Transforma as esquinas em curvas e devolve pontos próximos, para o caminhão andar por distância. */
function roundCorners(corners: readonly Point[]): Point[] {
  const points: Point[] = [];
  const [start, ...rest] = corners;
  if (!start) return points;
  let from = start;
  rest.forEach((corner, index) => {
    const next = rest[index + 1];
    const length = Math.hypot(corner[0] - from[0], corner[1] - from[1]);
    const reach = next ? length - CORNER : length;
    const enter: Point = [mix(from[0], corner[0], reach / length), mix(from[1], corner[1], reach / length)];
    for (let k = 0; k <= 40; k++) points.push([mix(from[0], enter[0], k / 40), mix(from[1], enter[1], k / 40)]);
    if (!next) return;
    const ahead = CORNER / Math.hypot(next[0] - corner[0], next[1] - corner[1]);
    const leave: Point = [mix(corner[0], next[0], ahead), mix(corner[1], next[1], ahead)];
    for (let k = 1; k < 12; k++) {
      const t = k / 12;
      const curve = (axis: 0 | 1) => (1 - t) ** 2 * enter[axis] + 2 * (1 - t) * t * corner[axis] + t ** 2 * leave[axis];
      points.push([curve(0), curve(1)]);
    }
    from = leave;
  });
  return points;
}

const POINTS = roundCorners([[230, 670], [520, 670], [520, 430], [800, 430], [800, 190], [1230, 190]]).map(tilt);
const DISTANCES = POINTS.reduce<number[]>((sums, point, index) => {
  const before = POINTS[index - 1];
  sums.push(before ? (sums[index - 1] ?? 0) + Math.hypot(point[0] - before[0], point[1] - before[1]) : 0);
  return sums;
}, []);
const LENGTH = DISTANCES.at(-1) ?? 0;

export const ROAD = pathOf(POINTS);
export const BOUNDS = {
  left: Math.min(...POINTS.map(([x]) => x)),
  right: Math.max(...POINTS.map(([x]) => x)),
  top: Math.min(...POINTS.map(([, y]) => y)),
  bottom: Math.max(...POINTS.map(([, y]) => y)),
};

/** Onde o caminhão está quando já fez `done` da rota, de 0 a 1, e o caminho que ficou para trás. */
export function truckAt(done: number): { position: Point; angle: number; trail: string } {
  const distance = clamp01(done) * LENGTH;
  const index = Math.max(1, DISTANCES.findIndex((sum) => sum >= distance));
  const from = POINTS[index - 1] ?? [0, 0];
  const to = POINTS[index] ?? from;
  const passed = DISTANCES[index - 1] ?? 0;
  const part = (distance - passed) / Math.max(1e-6, (DISTANCES[index] ?? 0) - passed);
  const position: Point = [mix(from[0], to[0], part), mix(from[1], to[1], part)];
  return { position, angle: (Math.atan2(to[1] - from[1], to[0] - from[0]) * 180) / Math.PI, trail: pathOf([...POINTS.slice(0, index), position]) };
}
