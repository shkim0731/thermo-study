import type { ReactNode } from "react";
import type { LABELS } from "@/lib/content/scenes/fluid2";
import { ARROW, Arr, BOX, DASH, FONT, LINE, LIQUID, Profile, Stream, Svg, Tx, Wall } from "./kit";

/**
 * 상황 도식 (유체역학 6~9장). 그래프 앞에서 "어떤 물리적 상황인가"를 먼저 보여 줍니다.
 * 모양은 여기서, 글자는 YAML labels에서 받습니다.
 * 색 규칙: 속도·흐름 = 파랑(mass), 힘 = 보라(work), 압력 = 주황(heat), 고체 벽 = Wall, 검사체적 = 점선(DASH.cv).
 */
type L = Record<string, string>;
type P = [number, number];

const SOLID = "fill-soft stroke-ink";
const AUX = "fill-none stroke-mute";
const WAKE = "fill-mute/15";
const FINE = 1.8;

/** 치수선: 양 끝에 짧은 눈금이 달린 mute 선 */
function Dim({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const nx = (-(y2 - y1) / len) * 4;
  const ny = ((x2 - x1) / len) * 4;
  return <path d={`M${x1},${y1}L${x2},${y2}M${x1 - nx},${y1 - ny}l${2 * nx},${2 * ny}M${x2 - nx},${y2 - ny}l${2 * nx},${2 * ny}`} className={AUX} strokeWidth={1.3} />;
}

/** 지시선 */
function Lead({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  return <path d={`M${x1},${y1}L${x2},${y2}`} className={AUX} strokeWidth={1.3} />;
}

/** 타원 둘레의 점들(닫힌 유선·소용돌이용). dir = 1이면 화면에서 시계 방향 */
function ring(cx: number, cy: number, rx: number, ry: number, dir: 1 | -1, start = 0, n = 28): P[] {
  return Array.from({ length: n + 1 }, (_, k) => {
    const a = start + (dir * 1.75 * Math.PI * k) / n;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)] as P;
  });
}

/** kit의 Profile과 같은 모양. 벽 가까이를 촘촘히 찍어 급한 기울기도 매끈하게 */
function FineProfile({ x0, y0, y1, u, n = 8 }: { x0: number; y0: number; y1: number; u: (t: number) => number; n?: number }) {
  const fine = Array.from({ length: 81 }, (_, k) => (1 - Math.cos((Math.PI * k) / 80)) / 2);
  return (
    <g>
      <line x1={x0} y1={y0} x2={x0} y2={y1} className="stroke-mute" strokeWidth={1.3} strokeDasharray={DASH.aux} />
      <path d={"M" + fine.map((t) => `${x0 + u(t)},${y0 + (y1 - y0) * t}`).join("L")} className="fill-none stroke-cool" strokeWidth={LINE} strokeLinejoin="round" />
      {Array.from({ length: n + 1 }, (_, k) => k / n).map((t) => (u(t) > 12 ? <Arr key={t} x1={x0} y1={y0 + (y1 - y0) * t} x2={x0 + u(t)} y2={y0 + (y1 - y0) * t} tone="mass" w={FINE} /> : null))}
    </g>
  );
}

/** f(y) = 0의 근(이분법). f(lo) < 0 < f(hi)라고 봅니다 */
function root(f: (y: number) => number, lo: number, hi: number) {
  let a = lo;
  let b = hi;
  for (let k = 0; k < 60; k++) {
    const m = (a + b) / 2;
    if (f(m) < 0) a = m;
    else b = m;
  }
  return (a + b) / 2;
}

const range = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, k) => a + ((b - a) * k) / n);
const poly = (pts: P[]) => "M" + pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join("L");

/** 앞은 둥글고 뒤는 뾰족한 날개꼴. 두께 = th × len */
function foilPath(x0: number, cy: number, len: number, th: number) {
  const t = th * len;
  return `M${x0},${cy}C${x0},${cy - 0.75 * t} ${x0 + 0.45 * len},${cy - 0.62 * t} ${x0 + len},${cy}C${x0 + 0.45 * len},${cy + 0.62 * t} ${x0},${cy + 0.75 * t} ${x0},${cy}Z`;
}

// ── 6장 ────────────────────────────────────────────────
/** 미분 요소를 드나드는 질량 유속과 늘어나는 요소 */
function ElementFlux(l: L) {
  const [x0, x1, y0, y1] = [195, 305, 70, 180];
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const hy = 105;
  const vx = 275;
  return (
    <Svg w={560} h={250} label={`${l.inX}, ${l.outX}, ${l.inY}, ${l.outY}`}>
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} className={BOX} strokeWidth={LINE} />
      {/* 잠시 뒤의 모양: 가로로 늘고 세로로 줄어 넓이가 같음 */}
      <rect x={cx - 74} y={cy - 40} width={148} height={80} className={AUX} strokeWidth={1.5} strokeDasharray={DASH.aux} />
      <Arr x1={120} y1={hy} x2={x0 - 3} y2={hy} tone="mass" w={ARROW.main} />
      <Arr x1={x1 + 3} y1={hy} x2={400} y2={hy} tone="mass" w={ARROW.main} />
      <Arr x1={vx} y1={240} x2={vx} y2={y1 + 3} tone="mass" w={ARROW.main} />
      <Arr x1={vx} y1={y0 - 3} x2={vx} y2={36} tone="mass" w={ARROW.main} />
      <Tx x={114} y={hy + 4} a="end">
        {l.inX}
      </Tx>
      <Tx x={406} y={hy + 4} a="start">
        {l.outX}
      </Tx>
      <Tx x={vx + 10} y={232} a="start">
        {l.inY}
      </Tx>
      <Tx x={vx + 10} y={46} a="start">
        {l.outY}
      </Tx>
      <Dim x1={x0} y1={196} x2={x1} y2={196} />
      <Tx x={220} y={214} tone="mute" size={FONT.note}>
        {l.dx}
      </Tx>
      <Dim x1={180} y1={y0} x2={180} y2={y1} />
      <Tx x={172} y={155} a="end" tone="mute" size={FONT.note}>
        {l.dy}
      </Tx>
      <Tx x={cx + 82} y={cy + 56} a="start" tone="mute" size={FONT.note}>
        {l.deformed}
      </Tx>
    </Svg>
  );
}

/** 두 유선 사이의 흐름관: 간격이 좁아지면 빨라짐 */
function StreamTube(l: L) {
  const up: P[] = [[30, 40], [150, 42], [280, 62], [400, 82], [530, 86]];
  const lo: P[] = [[30, 172], [150, 170], [280, 150], [400, 128], [530, 124]];
  const wide = [70, 106, 142];
  const narrow = [93, 105, 117];
  return (
    <Svg w={570} h={210} label={`${l.psi1}, ${l.psi2}, ${l.q}`}>
      <path d={poly(up) + "L" + [...lo].reverse().map(([x, y]) => `${x},${y}`).join("L") + "Z"} className={LIQUID} />
      <Stream pts={up} arrow={0.55} />
      <Stream pts={lo} arrow={0.55} />
      {wide.map((y) => (
        <Arr key={y} x1={150} y1={y} x2={180} y2={y} tone="mass" w={FINE} />
      ))}
      {narrow.map((y) => (
        <Arr key={y} x1={400} y1={y} x2={480} y2={y} tone="mass" w={FINE} />
      ))}
      <Dim x1={136} y1={44} x2={136} y2={168} />
      <Dim x1={388} y1={84} x2={388} y2={126} />
      <Tx x={536} y={90} a="start">
        {l.psi2}
      </Tx>
      <Tx x={536} y={128} a="start">
        {l.psi1}
      </Tx>
      <Tx x={285} y={111} bold>
        {l.q}
      </Tx>
      <Tx x={150} y={196} tone="mute" size={FONT.note}>
        {l.wide}
      </Tx>
      <Tx x={420} y={156} tone="mute" size={FONT.note}>
        {l.narrow}
      </Tx>
    </Svg>
  );
}

/** 직각 모서리로 흘러드는 흐름: 유선(ψ = 2xy)과 등퍼텐셜선(φ = x² − y²) */
function CornerFlow(l: L) {
  const ox = 70;
  const oy = 200;
  const s = 58;
  const X = (x: number) => ox + s * x;
  const Y = (y: number) => oy - s * y;
  const clip = (pts: P[]) => pts.filter(([x, y]) => x >= 0 && x <= 3 && y >= 0 && y <= 3);
  const stream = (c: number) => clip(range(c / 6, 3, 40).map((x) => [x, c / (2 * x)] as P)).map(([x, y]) => [X(x), Y(y)] as P);
  const pot = (k: number) => clip(range(Math.sqrt(Math.max(0, k)), 3, 40).map((x) => [x, Math.sqrt(Math.max(0, x * x - k))] as P)).map(([x, y]) => [X(x), Y(y)] as P);
  // 유선 c = 2와 φ = 0(대각선)의 교점 (1, 1)에서 직각 표시
  const m: P = [X(1), Y(1)];
  const e = 9 / Math.SQRT2;
  return (
    <Svg w={560} h={230} label={`${l.streamline}, ${l.potential}`}>
      <rect x={ox} y={Y(3)} width={3 * s} height={3 * s} className={LIQUID} />
      {[-4, -1.5, 0, 1.5, 4].map((k) => (
        <path key={k} d={poly(pot(k))} className="fill-none stroke-mute" strokeWidth={1.5} strokeDasharray={DASH.aux} />
      ))}
      {[0.6, 2, 4.2].map((c) => (
        <Stream key={c} pts={stream(c)} arrow={0.35} />
      ))}
      <path d={`M${m[0] + e},${m[1] + e}l${e},${-e}l${-e},${-e}`} className="fill-none stroke-ink" strokeWidth={1.4} />
      <Wall x1={ox} y1={oy} x2={ox + 3 * s} y2={oy} />
      <Wall x1={ox} y1={oy} x2={ox} y2={Y(3)} side={-1} />
      <Tx x={ox + 1.5 * s} y={oy + 24} tone="mute" size={FONT.note}>
        {l.wall}
      </Tx>
      <Lead x1={m[0] + 14} y1={m[1] + 2} x2={300} y2={150} />
      <Tx x={304} y={154} a="start">
        {l.right}
      </Tx>
      {/* 범례 */}
      <Stream pts={[[300, 60], [350, 60]]} arrow={0.8} />
      <Tx x={360} y={64} a="start">
        {l.streamline}
      </Tx>
      <line x1={300} y1={92} x2={350} y2={92} className="stroke-mute" strokeWidth={1.5} strokeDasharray={DASH.aux} />
      <Tx x={360} y={96} a="start">
        {l.potential}
      </Tx>
    </Svg>
  );
}

/** 균일류 + 용출 = 반무한체 */
function HalfBody(l: L) {
  const s = 24;
  const ox = 170;
  const cy = 135;
  const X = (x: number) => ox + s * x;
  // 단위 b. 유선: y + θ = c (θ = atan2(y, x))
  const line = (c: number, xa: number, xb: number) =>
    range(xa, xb, 90).map((x) => {
      const y = root((y) => y + Math.atan2(y, x) - c, 1e-6, c);
      return [X(x), y * s] as P;
    });
  const body = line(Math.PI, -0.999, 11.5);
  const half = (pts: P[], sg: 1 | -1) => pts.map(([x, y]) => [x, cy - sg * y] as P);
  const outline = "M" + X(-1) + "," + cy + "L" + half(body, 1).map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join("L") + "L" + [...half(body, -1)].reverse().map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join("L") + "Z";
  const wEnd = body[body.length - 1][1];
  return (
    <Svg w={560} h={270} label={`${l.u}, ${l.source}, ${l.body}`}>
      <path d={outline} className={SOLID} strokeWidth={LINE} />
      {[Math.PI + 0.8, Math.PI + 1.8].map((c) =>
        ([1, -1] as const).map((sg) => <Stream key={`${c}${sg}`} pts={half(line(c, -6, 11.5), sg)} arrow={0.12} />),
      )}
      <Stream pts={[[X(-6), cy], [X(-1) - 2, cy]]} arrow={0.5} />
      <Arr x1={30} y1={34} x2={90} y2={34} tone="mass" w={ARROW.main} />
      <Tx x={98} y={38} a="start">
        {l.u}
      </Tx>
      {/* 용출과 정체점 */}
      <circle cx={ox} cy={cy} r={4} className="fill-ink" />
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const a = (k * Math.PI) / 3 + Math.PI / 6;
        return <Arr key={k} x1={ox + 6 * Math.cos(a)} y1={cy + 6 * Math.sin(a)} x2={ox + 20 * Math.cos(a)} y2={cy + 20 * Math.sin(a)} tone="mass" w={1.4} />;
      })}
      <Tx x={ox + 26} y={cy - 8} a="start" size={FONT.note}>
        {l.source}
      </Tx>
      <circle cx={X(-1)} cy={cy} r={3.5} className="fill-hot" />
      <Lead x1={X(-1) - 3} y1={cy + 4} x2={112} y2={cy + 80} />
      <Tx x={110} y={cy + 94} a="end">
        {l.stag}
      </Tx>
      <Dim x1={X(-1)} y1={cy + 9} x2={ox} y2={cy + 9} />
      <Tx x={(X(-1) + ox) / 2} y={cy + 24} tone="mute" size={FONT.note}>
        {l.b}
      </Tx>
      <Dim x1={X(11.5) - 6} y1={cy - wEnd} x2={X(11.5) - 6} y2={cy + wEnd} />
      <Tx x={X(11.5) + 4} y={cy + 4} a="start" tone="mute" size={FONT.note}>
        {l.width}
      </Tx>
      <Tx x={X(6)} y={cy + 4} bold size={FONT.title}>
        {l.body}
      </Tx>
    </Svg>
  );
}

/** 원기둥 둘레의 퍼텐셜 유동과 표면 각 θ */
function CylinderFlow(l: L) {
  const a = 40;
  const cx = 280;
  const cy = 130;
  const line = (c: number) =>
    range(-4, 4, 80).map((x) => {
      const lo = Math.sqrt(Math.max(0, 1 - x * x)) + 1e-6;
      const y = root((y) => y * (1 - 1 / (x * x + y * y)) - c, lo, c + 3);
      return [cx + a * x, y * a] as P;
    });
  const th = (55 * Math.PI) / 180;
  const pt: P = [cx + a * Math.cos(th), cy - a * Math.sin(th)];
  return (
    <Svg w={560} h={262} label={`${l.u}, ${l.front}, ${l.rear}`}>
      {[0.35, 0.9, 1.6].map((c) =>
        ([1, -1] as const).map((sg) => <Stream key={`${c}${sg}`} pts={line(c).map(([x, y]) => [x, cy - sg * y] as P)} arrow={0.15} />),
      )}
      <Stream pts={[[cx - 4 * a, cy], [cx - a - 2, cy]]} arrow={0.5} />
      <Stream pts={[[cx + a + 2, cy], [cx + 4 * a, cy]]} arrow={0.6} />
      <circle cx={cx} cy={cy} r={a} className={SOLID} strokeWidth={LINE} />
      {/* 앞뒤에서 같은 크기로 미는 압력 */}
      <Arr x1={cx - a - 34} y1={cy - 14} x2={cx - a - 3} y2={cy - 6} tone="heat" w={FINE} />
      <Arr x1={cx + a + 34} y1={cy - 14} x2={cx + a + 3} y2={cy - 6} tone="heat" w={FINE} />
      {/* 각 θ: 뒤 정체점(오른쪽)에서 잼 */}
      <line x1={cx} y1={cy} x2={cx + a} y2={cy} className="stroke-mute" strokeWidth={1.3} strokeDasharray={DASH.aux} />
      <line x1={cx} y1={cy} x2={pt[0]} y2={pt[1]} className="stroke-mute" strokeWidth={1.3} />
      <path d={`M${cx + 18},${cy}A18,18 0 0 0 ${cx + 18 * Math.cos(th)},${cy - 18 * Math.sin(th)}`} className="fill-none stroke-ink" strokeWidth={1.3} />
      <Tx x={cx + 22} y={cy - 6} a="start" size={FONT.note}>
        {l.theta}
      </Tx>
      {[cx - a, cx + a].map((x) => (
        <circle key={x} cx={x} cy={cy} r={3.5} className="fill-hot" />
      ))}
      <circle cx={cx} cy={cy - a} r={3.5} className="fill-ink" />
      <Lead x1={cx - a - 2} y1={cy + 5} x2={cx - 92} y2={cy + 100} />
      <Tx x={cx - 94} y={cy + 114} a="end">
        {l.front}
      </Tx>
      <Lead x1={cx + a + 2} y1={cy + 5} x2={cx + 92} y2={cy + 100} />
      <Tx x={cx + 94} y={cy + 114} a="start">
        {l.rear}
      </Tx>
      <Lead x1={cx} y1={cy - a - 3} x2={cx} y2={cy - 96} />
      <Tx x={cx} y={cy - 102}>
        {l.top}
      </Tx>
      <Arr x1={40} y1={28} x2={100} y2={28} tone="mass" w={ARROW.main} />
      <Tx x={34} y={32} a="end">
        {l.u}
      </Tx>
    </Svg>
  );
}

/** 원관 속 층류: 압력차가 밀고 벽 전단이 막아 포물선 분포 */
function PipeLaminar(l: L) {
  const [xa, xb] = [60, 500];
  const [yt, yb] = [60, 170];
  const yc = (yt + yb) / 2;
  const xp = 230;
  const um = 130;
  return (
    <Svg w={560} h={218} label={`${l.p1}, ${l.p2}, ${l.umax}`}>
      <rect x={xa} y={yt} width={xb - xa} height={yb - yt} className={LIQUID} />
      <Wall x1={xa} y1={yt} x2={xb} y2={yt} side={-1} />
      <Wall x1={xa} y1={yb} x2={xb} y2={yb} />
      <line x1={xa} y1={yc} x2={xb} y2={yc} className="stroke-mute" strokeWidth={1.2} strokeDasharray="10 4 2 4" />
      <Profile x0={xp} y0={yt} y1={yb} u={(t) => 4 * um * t * (1 - t)} n={8} />
      <Tx x={xp + um + 6} y={yc + 4} a="start">
        {l.umax}
      </Tx>
      {/* 압력 */}
      <Arr x1={14} y1={yc} x2={xa - 4} y2={yc} tone="heat" w={ARROW.main} />
      <Tx x={34} y={yc - 14}>
        {l.p1}
      </Tx>
      <Arr x1={546} y1={yc} x2={xb + 4} y2={yc} tone="heat" w={1.8} />
      <Tx x={524} y={yc - 14}>
        {l.p2}
      </Tx>
      {/* 벽 전단응력: 유체를 거슬러 */}
      <Arr x1={350} y1={yt + 7} x2={310} y2={yt + 7} tone="work" w={FINE} />
      <Arr x1={350} y1={yb - 7} x2={310} y2={yb - 7} tone="work" w={FINE} />
      <Tx x={330} y={yt - 14}>
        {l.tau}
      </Tx>
      {/* 반지름 */}
      <Dim x1={420} y1={yc} x2={420} y2={yc - 32} />
      <Tx x={428} y={yc - 12} a="start" tone="mute" size={FONT.note}>
        {l.r}
      </Tx>
      <Dim x1={468} y1={yc} x2={468} y2={yt + 1} />
      <Tx x={476} y={yc - 24} a="start" tone="mute" size={FONT.note}>
        {l.R}
      </Tx>
      <Dim x1={xa} y1={yb + 22} x2={xb} y2={yb + 22} />
      <Tx x={(xa + xb) / 2} y={yb + 40} tone="mute" size={FONT.note}>
        {l.L}
      </Tx>
    </Svg>
  );
}

// ── 7장 ────────────────────────────────────────────────
/** 관 압력강하 실험: 길이 l 사이의 압력차를 액주로 잼. labels.ideal이 있으면 손실 없는 경우의 수평선 */
function PipeDp(l: L) {
  const [xa, xb] = [50, 540];
  const [yt, yb] = [150, 190];
  const tubes = [110, 230, 350, 470];
  const top = (k: number) => 40 + 26 * k;
  return (
    <Svg w={600} h={232} label={`${l.u}, ${l.dp}`}>
      <rect x={xa} y={yt} width={xb - xa} height={yb - yt} className={LIQUID} />
      <line x1={xa} y1={yb} x2={xb} y2={yb} className="stroke-ink" strokeWidth={LINE} />
      <path d={`M${xa},${yt}` + tubes.map((x) => `H${x - 5}V22M${x + 5},22V${yt}`).join("") + `H${xb}`} className="fill-none stroke-ink" strokeWidth={LINE} />
      {tubes.map((x, k) => (
        <rect key={x} x={x - 4} y={top(k)} width={8} height={yt - top(k)} className="fill-cool/40" />
      ))}
      <line x1={tubes[0]} y1={top(0)} x2={tubes[3]} y2={top(3)} className="stroke-mute" strokeWidth={1.3} strokeDasharray={DASH.aux} />
      {l.ideal && (
        <>
          <line x1={tubes[0] + 6} y1={top(0)} x2={560} y2={top(0)} className="stroke-mute" strokeWidth={1.3} strokeDasharray={DASH.aux} />
          <Tx x={170} y={top(0) - 6} tone="mute" size={FONT.note}>
            {l.ideal}
          </Tx>
        </>
      )}
      {!l.ideal && <line x1={tubes[0] + 6} y1={top(0)} x2={512} y2={top(0)} className="stroke-mute" strokeWidth={1.3} strokeDasharray={DASH.aux} />}
      <Dim x1={502} y1={top(0) + 1} x2={502} y2={top(3)} />
      <Tx x={510} y={(top(0) + top(3)) / 2 + 4} a="start">
        {l.dp}
      </Tx>
      <Arr x1={160} y1={170} x2={210} y2={170} tone="mass" w={ARROW.main} />
      <Tx x={170} y={140}>
        {l.u}
      </Tx>
      <Tx x={290} y={140}>
        {l.fluid}
      </Tx>
      <Dim x1={tubes[0]} y1={206} x2={tubes[3]} y2={206} />
      <Tx x={(tubes[0] + tubes[3]) / 2} y={223} tone="mute" size={FONT.note}>
        {l.l}
      </Tx>
      <Dim x1={xa - 14} y1={yt} x2={xa - 14} y2={yb} />
      <Tx x={xa - 20} y={(yt + yb) / 2 + 4} a="end" tone="mute" size={FONT.note}>
        {l.d}
      </Tx>
    </Svg>
  );
}

/** 같은 물체, 작은 Re와 큰 Re의 흐름 모습 */
function ReRegimes(l: L) {
  const a = 22;
  const panel = (x0: number, low: boolean) => {
    const cx = x0 + 130;
    const cy = 115;
    const k = low ? 3.2 : 1;
    const line = (c: number) =>
      range(-5, 5, 80).map((x) => {
        const xx = low || x <= 0 ? x : 0;
        const lo = Math.sqrt(Math.max(0, k - xx * xx)) + 1e-6;
        const y = root((y) => y * (1 - k / (xx * xx + y * y)) - c, lo, c + 4);
        return [cx + a * x, y * a] as P;
      });
    return (
      <g>
        <Tx x={cx} y={24} bold size={FONT.title}>
          {low ? l.low : l.high}
        </Tx>
        {low ? <circle cx={cx} cy={cy} r={a * 2.6} className={WAKE} /> : <path d={`M${cx},${cy - a}L${cx + 110},${cy - a - 6}V${cy + a + 6}L${cx},${cy + a}Z`} className={WAKE} />}
        {[0.6, 1.6].map((c) =>
          ([1, -1] as const).map((sg) => <Stream key={`${c}${sg}`} pts={line(c).map(([x, y]) => [x, cy - sg * y] as P)} arrow={0.15} />),
        )}
        <circle cx={cx} cy={cy} r={a} className={SOLID} strokeWidth={LINE} />
        <Dim x1={cx - a + 3} y1={cy + 6} x2={cx + a - 3} y2={cy + 6} />
        <Tx x={cx} y={cy - 2} tone="mute" size={FONT.note}>
          {l.l}
        </Tx>
      </g>
    );
  };
  return (
    <Svg w={580} h={212} label={`${l.low}, ${l.high}`}>
      {panel(0, true)}
      {panel(300, false)}
      <line x1={290} y1={40} x2={290} y2={200} className="stroke-line" strokeWidth={1} />
      <Arr x1={8} y1={190} x2={58} y2={190} tone="mass" w={ARROW.main} />
      <Tx x={66} y={194} a="start">
        {l.u}
      </Tx>
    </Svg>
  );
}

/** 프루드 수(개수로의 표면파)와 마하 수(기체 속 음파) */
function FrMa(l: L) {
  const [xa, xb] = [20, 260];
  const ys = 110;
  const yb = 170;
  const bx = 430;
  const by = 120;
  return (
    <Svg w={580} h={222} label={`${l.channel}, ${l.gas}`}>
      {/* 개수로 */}
      <Tx x={140} y={26} bold size={FONT.title}>
        {l.channel}
      </Tx>
      <path d={`M${xa},${ys}H120Q150,${ys - 14} 180,${ys}H${xb}V${yb}H${xa}Z`} className={LIQUID} />
      <path d={`M${xa},${ys}H120Q150,${ys - 14} 180,${ys}H${xb}`} className="fill-none stroke-cool" strokeWidth={1.6} />
      <Wall x1={xa} y1={yb} x2={xb} y2={yb} />
      <Arr x1={140} y1={86} x2={100} y2={86} tone="ink" w={1.6} />
      <Arr x1={160} y1={86} x2={200} y2={86} tone="ink" w={1.6} />
      <Tx x={150} y={68}>
        {l.wave}
      </Tx>
      <Arr x1={50} y1={146} x2={120} y2={146} tone="mass" w={ARROW.main} />
      <Tx x={128} y={150} a="start">
        {l.u}
      </Tx>
      <Dim x1={240} y1={ys + 1} x2={240} y2={yb - 1} />
      <Tx x={234} y={ys + 32} a="end" tone="mute" size={FONT.note}>
        {l.depth}
      </Tx>
      <Tx x={140} y={206} bold>
        {l.fr}
      </Tx>
      <line x1={290} y1={40} x2={290} y2={210} className="stroke-line" strokeWidth={1} />
      {/* 기체 속 물체와 음파 */}
      <Tx x={440} y={26} bold size={FONT.title}>
        {l.gas}
      </Tx>
      {[0, 1, 2].map((k) => (
        <circle key={k} cx={bx + 30 - 25 * k} cy={by} r={74 - 25 * k} className="fill-none stroke-mute" strokeWidth={1.3} strokeDasharray={DASH.aux} />
      ))}
      <path d={foilPath(bx - 40, by, 80, 0.3)} className={SOLID} strokeWidth={LINE} />
      <Arr x1={310} y1={by} x2={346} y2={by} tone="mass" w={ARROW.main} />
      <Tx x={318} y={by - 10}>
        {l.u}
      </Tx>
      <Tx x={bx + 84} y={by - 66} a="start" tone="mute" size={FONT.note}>
        {l.sound}
      </Tx>
      <Tx x={440} y={206} bold>
        {l.ma}
      </Tx>
    </Svg>
  );
}

/** 무차원화에 쓰는 기준량: 속도 U, 길이 l, 압력 ρU², 시간 l/U, 중력 g */
function Scales(l: L) {
  const cx = 290;
  const cy = 110;
  const up: P[] = [[100, 60], [200, 58], [250, 48], [290, 45], [330, 48], [380, 58], [480, 60]];
  return (
    <Svg w={560} h={214} label={`${l.u}, ${l.l}, ${l.p}`}>
      <Stream pts={up} arrow={0.1} />
      <Stream pts={up.map(([x, y]) => [x, 2 * cy - y] as P)} arrow={0.1} />
      <ellipse cx={cx} cy={cy} rx={80} ry={30} className={SOLID} strokeWidth={LINE} />
      {[85, 110, 135].map((y) => (
        <Arr key={y} x1={20} y1={y} x2={70} y2={y} tone="mass" w={ARROW.main} />
      ))}
      <Tx x={45} y={74}>
        {l.u}
      </Tx>
      <Arr x1={160} y1={cy} x2={207} y2={cy} tone="heat" w={ARROW.main} />
      <Tx x={150} y={cy - 12} a="end">
        {l.p}
      </Tx>
      {/* 기준 시간: 물체 길이를 지나는 데 걸리는 시간 */}
      <circle cx={210} cy={50} r={4} className="fill-cool" />
      <circle cx={370} cy={56} r={4} className="fill-cool" />
      <Tx x={cx} y={30}>
        {l.t}
      </Tx>
      <Arr x1={496} y1={86} x2={496} y2={136} tone="ink" />
      <Tx x={506} y={116} a="start">
        {l.g}
      </Tx>
      <Dim x1={210} y1={182} x2={370} y2={182} />
      <Tx x={cx} y={200} tone="mute" size={FONT.note}>
        {l.l}
      </Tx>
    </Svg>
  );
}

// ── 8장 ────────────────────────────────────────────────
/** 레이놀즈 실험: 관 속에 넣은 염료 줄기의 모습 */
function DyePipe(l: L) {
  const [xa, xb] = [120, 470];
  const rows = [62, 138, 214];
  const h = 18;
  const names = [l.laminar, l.transition, l.turbulent];
  const wave = (yc: number, x0: number, grow: number) =>
    poly(
      range(140, xb, 120).map((x) => {
        const amp = x < x0 ? 0 : Math.min(h - 3, grow * (x - x0));
        return [x, yc + amp * Math.sin((x - x0) / 9)] as P;
      }),
    );
  // 난류: 금방 불규칙하게 흔들리다 관 전체로 퍼짐
  const turb = (yc: number) =>
    poly(
      range(140, 300, 60).map((x) => {
        const amp = Math.min(h - 3, 0.3 * Math.max(0, x - 160));
        return [x, yc + amp * (0.7 * Math.sin((x - 160) / 7) + 0.3 * Math.sin((x - 160) / 3.1))] as P;
      }),
    );
  return (
    <Svg w={600} h={250} label={names.join(", ")}>
      {rows.map((yc, k) => (
        <g key={k}>
          <rect x={xa} y={yc - h} width={xb - xa} height={2 * h} className={LIQUID} />
          <line x1={xa} y1={yc - h} x2={xb} y2={yc - h} className="stroke-ink" strokeWidth={LINE} />
          <line x1={xa} y1={yc + h} x2={xb} y2={yc + h} className="stroke-ink" strokeWidth={LINE} />
          <path d={`M${xa - 30},${yc - h - 16}Q${xa - 4},${yc - h - 2} ${xa},${yc - h}M${xa - 30},${yc + h + 16}Q${xa - 4},${yc + h + 2} ${xa},${yc + h}`} className="fill-none stroke-ink" strokeWidth={LINE} />
          {/* 염료 주입관 */}
          <path d={`M132,${yc - h - 22}V${yc}H140`} className="fill-none stroke-ink" strokeWidth={1.6} />
          <Arr x1={44} y1={yc} x2={96} y2={yc} tone="mass" w={ARROW.main} />
          <Tx x={xb + 12} y={yc + 4} a="start" bold>
            {names[k]}
          </Tx>
        </g>
      ))}
      <path d={`M140,${rows[0]}H${xb}`} className="fill-none stroke-ink" strokeWidth={1.6} />
      <path d={wave(rows[1], 290, 0.08)} className="fill-none stroke-ink" strokeWidth={1.6} />
      <path d={turb(rows[2])} className="fill-none stroke-ink" strokeWidth={1.4} />
      <path d={`M210,${rows[2] - 6}Q250,${rows[2] - h + 2} 300,${rows[2] - h + 1}H${xb}V${rows[2] + h - 1}H300Q250,${rows[2] + h - 2} 210,${rows[2] + 6}Z`} className="fill-ink/15" />
      <Tx x={70} y={rows[0] - 10}>
        {l.u}
      </Tx>
      <Tx x={150} y={rows[0] - h - 12} a="start" tone="mute" size={FONT.note}>
        {l.dye}
      </Tx>
    </Svg>
  );
}

/** 관 속 반지름 r의 유체 기둥에 걸리는 힘의 균형 */
function PipeForce(l: L) {
  const [xa, xb] = [50, 520];
  const [yt, yb] = [50, 180];
  const yc = (yt + yb) / 2;
  const r = 40;
  const [e0, e1] = [180, 360];
  return (
    <Svg w={560} h={238} label={`${l.p1}, ${l.p2}, ${l.tau}`}>
      <rect x={xa} y={yt} width={xb - xa} height={yb - yt} className={LIQUID} />
      <Wall x1={xa} y1={yt} x2={xb} y2={yt} side={-1} />
      <Wall x1={xa} y1={yb} x2={xb} y2={yb} />
      <rect x={e0} y={yc - r} width={e1 - e0} height={2 * r} className="fill-cool/20 stroke-ink" strokeWidth={1.6} strokeDasharray={DASH.cv} />
      <Arr x1={60} y1={yc} x2={124} y2={yc} tone="mass" w={ARROW.main} />
      {[-20, 0, 20].map((d) => (
        <g key={d}>
          <Arr x1={148} y1={yc + d} x2={e0 - 3} y2={yc + d} tone="heat" w={FINE} />
          <Arr x1={e1 + 30} y1={yc + d} x2={e1 + 3} y2={yc + d} tone="heat" w={FINE} />
        </g>
      ))}
      <Tx x={150} y={yc + 58}>
        {l.p1}
      </Tx>
      <Tx x={e1 + 34} y={yc + 58}>
        {l.p2}
      </Tx>
      <Arr x1={300} y1={yc - r} x2={256} y2={yc - r} tone="work" w={FINE} />
      <Arr x1={300} y1={yc + r} x2={256} y2={yc + r} tone="work" w={FINE} />
      <Tx x={306} y={yc - r - 6} a="start">
        {l.tau}
      </Tx>
      <Dim x1={420} y1={yc} x2={420} y2={yc - r} />
      <Tx x={428} y={yc - 16} a="start" tone="mute" size={FONT.note}>
        {l.r}
      </Tx>
      <Dim x1={e0} y1={yb + 22} x2={e1} y2={yb + 22} />
      <Tx x={(e0 + e1) / 2} y={yb + 40} tone="mute" size={FONT.note}>
        {l.l}
      </Tx>
      <Lead x1={250} y1={30} x2={e0 + 6} y2={yc - r + 4} />
      <Tx x={256} y={30} a="start">
        {l.cv}
      </Tx>
    </Svg>
  );
}

/** 난류 속의 한 점에서 잰 속도: 평균 + 요동 */
function TurbProbe(l: L) {
  const [xa, xb] = [30, 540];
  const [yt, yb] = [44, 184];
  const p: P = [300, 116];
  const eddies: [number, number, 1 | -1][] = [
    [110, 88, 1],
    [190, 146, -1],
    [228, 76, 1],
    [440, 80, -1],
    [478, 150, 1],
    [380, 158, -1],
  ];
  return (
    <Svg w={570} h={204} label={`${l.probe}, ${l.mean}, ${l.fluct}`}>
      <rect x={xa} y={yt} width={xb - xa} height={yb - yt} className={LIQUID} />
      <Wall x1={xa} y1={yt} x2={xb} y2={yt} side={-1} />
      <Wall x1={xa} y1={yb} x2={xb} y2={yb} />
      {eddies.map(([x, y, d], k) => (
        <Stream key={k} pts={ring(x, y, 17, 12, d, k)} arrow={0.97} w={1.5} />
      ))}
      <Tx x={110} y={66} tone="mute" size={FONT.note}>
        {l.eddy}
      </Tx>
      {/* 속도계 */}
      <line x1={p[0]} y1={yt - 26} x2={p[0]} y2={p[1] - 4} className="stroke-ink" strokeWidth={2.4} />
      <circle cx={p[0]} cy={p[1]} r={4} className="fill-ink" />
      <Tx x={p[0] + 8} y={yt - 14} a="start">
        {l.probe}
      </Tx>
      <Arr x1={p[0]} y1={p[1]} x2={p[0] + 70} y2={p[1]} tone="mass" w={ARROW.main} />
      <Arr x1={p[0]} y1={p[1]} x2={p[0] + 90} y2={p[1] - 28} tone="mass" w={FINE} dash={DASH.aux} />
      <Arr x1={p[0] + 70} y1={p[1] + 0} x2={p[0] + 90} y2={p[1]} tone="ink" w={1.4} />
      <Arr x1={p[0] + 90} y1={p[1]} x2={p[0] + 90} y2={p[1] - 26} tone="ink" w={1.4} />
      <Tx x={p[0] + 35} y={p[1] + 20}>
        {l.mean}
      </Tx>
      <Tx x={p[0] + 98} y={p[1] - 10} a="start">
        {l.fluct}
      </Tx>
    </Svg>
  );
}

/** 관 벽 확대: 돌기 높이 ε와 점성저층 두께 */
function RoughPipe(l: L) {
  const yw = 176;
  const sub = 16;
  const panel = (x0: number, rough: boolean) => {
    const bump = rough ? 26 : 6;
    const n = 10;
    const w = 240 / n;
    const teeth = range(0, n - 1, n - 1)
      .map((k) => `L${x0 + 20 + k * w + w / 2},${yw - bump * (0.75 + 0.25 * Math.sin(k * 2.3))}L${x0 + 20 + (k + 1) * w},${yw}`)
      .join("");
    const ex = x0 + 20 + 8.5 * w;
    return (
      <g>
        <Tx x={x0 + 140} y={24} bold size={FONT.title}>
          {rough ? l.rough : l.smooth}
        </Tx>
        <rect x={x0 + 20} y={yw - sub} width={240} height={sub} className="fill-cool/30" />
        <line x1={x0 + 20} y1={yw - sub} x2={x0 + 260} y2={yw - sub} className="stroke-ink" strokeWidth={1.3} strokeDasharray={DASH.aux} />
        <FineProfile x0={x0 + 40} y0={44} y1={yw - (rough ? bump * 0.6 : 0)} u={(t) => 140 * Math.pow(Math.max(0, 1 - t), 1 / 7)} n={6} />
        {rough &&
          [x0 + 120, x0 + 200].map((x, k) => (
            <Stream key={x} pts={ring(x, yw - bump - 10, 10, 7, k ? 1 : -1, 0)} arrow={0.97} w={1.4} />
          ))}
        <path d={`M${x0 + 20},${yw}${teeth}V${yw + 12}H${x0 + 20}Z`} className={SOLID} strokeWidth={1.6} strokeLinejoin="round" />
        {rough && (
          <>
            <Dim x1={ex + 14} y1={yw} x2={ex + 14} y2={yw - bump} />
            <Tx x={ex + 22} y={yw - bump / 2 + 4} a="start" tone="mute" size={FONT.note}>
              {l.eps}
            </Tx>
          </>
        )}
      </g>
    );
  };
  return (
    <Svg w={580} h={214} label={`${l.smooth}, ${l.rough}`}>
      {panel(0, false)}
      {panel(300, true)}
      <Lead x1={200} y1={yw - sub / 2} x2={220} y2={yw + 24} />
      <Tx x={224} y={yw + 32} a="start" tone="mute" size={FONT.note}>
        {l.sub}
      </Tx>
      <Tx x={96} y={60} a="start">
        {l.u}
      </Tx>
    </Svg>
  );
}

/** 넓이가 같은 세 단면과 오리피스 유량계 */
function DuctOrifice(l: L) {
  const cy = 80;
  const r = 28;
  const sq = Math.sqrt(Math.PI) * r;
  const fb = sq / 2;
  const fa = 2 * sq;
  const [ya, yb] = [60, 140];
  const xo = 420;
  const up: P[] = [[305, 78], [380, 80], [412, 87], [440, 92], [465, 93], [510, 86], [592, 79]];
  return (
    <Svg w={600} h={196} label={`${l.circle}, ${l.square}, ${l.flat}, ${l.orifice}`}>
      <circle cx={45} cy={cy} r={r} className="fill-cool/15 stroke-ink" strokeWidth={LINE} />
      <rect x={128 - sq / 2} y={cy - sq / 2} width={sq} height={sq} className="fill-cool/15 stroke-ink" strokeWidth={LINE} />
      <rect x={220 - fa / 2} y={cy - fb / 2} width={fa} height={fb} className="fill-cool/15 stroke-ink" strokeWidth={LINE} />
      <Tx x={45} y={136}>
        {l.circle}
      </Tx>
      <Tx x={128} y={136}>
        {l.square}
      </Tx>
      <Tx x={220} y={136}>
        {l.flat}
      </Tx>
      <Tx x={135} y={170} bold>
        {l.dh}
      </Tx>
      <line x1={288} y1={30} x2={288} y2={186} className="stroke-line" strokeWidth={1} />
      {/* 오리피스 */}
      <rect x={300} y={ya} width={292} height={yb - ya} className={LIQUID} />
      <Wall x1={300} y1={ya} x2={592} y2={ya} side={-1} />
      <Wall x1={300} y1={yb} x2={592} y2={yb} />
      <rect x={xo - 3} y={ya} width={6} height={22} className={SOLID} strokeWidth={1.4} />
      <rect x={xo - 3} y={yb - 22} width={6} height={22} className={SOLID} strokeWidth={1.4} />
      <Stream pts={up} arrow={0.15} />
      <Stream pts={up.map(([x, y]) => [x, 200 - y] as P)} arrow={0.15} />
      <Stream pts={[[305, 100], [592, 100]]} arrow={0.1} />
      <Stream pts={ring(495, 70, 12, 6, 1, 0)} arrow={0.97} w={1.3} />
      <Stream pts={ring(495, 130, 12, 6, -1, 0)} arrow={0.97} w={1.3} />
      {[360, 465].map((x, k) => (
        <g key={x}>
          <path d={`M${x - 3},${ya}V30M${x + 3},30V${ya}`} className="fill-none stroke-ink" strokeWidth={1.4} />
          <Tx x={x} y={22}>
            {k ? l.p2 : l.p1}
          </Tx>
        </g>
      ))}
      <Tx x={xo - 4} y={164} a="end">
        {l.orifice}
      </Tx>
      <Lead x1={xo} y1={yb + 4} x2={xo - 2} y2={152} />
      <Lead x1={465} y1={106} x2={478} y2={152} />
      <Tx x={472} y={164} a="start">
        {l.vena}
      </Tx>
    </Svg>
  );
}

// ── 9장 ────────────────────────────────────────────────
/** 달리는 자동차와 항력, 정면 면적 */
function CarDrag(l: L) {
  const car = "M140,150L140,128Q146,112 188,108L238,82Q258,72 300,72L350,74Q376,77 396,100L440,108Q462,112 462,130L462,150Z";
  return (
    <Svg w={600} h={196} label={`${l.u}, ${l.fd}, ${l.area}`}>
      {[84, 112, 140].map((y) => (
        <Arr key={y} x1={24} y1={y} x2={104} y2={y} tone="mass" w={ARROW.main} />
      ))}
      <Tx x={64} y={70}>
        {l.u}
      </Tx>
      <Stream pts={[[110, 66], [200, 62], [260, 48], [320, 46], [400, 60], [452, 78]]} arrow={0.12} />
      <path d={`M462,108Q500,104 560,110V146Q500,152 462,146Z`} className={WAKE} />
      <path d={car} className={SOLID} strokeWidth={LINE} strokeLinejoin="round" />
      {[190, 410].map((x) => (
        <circle key={x} cx={x} cy={152} r={16} className="fill-ink/70 stroke-ink" strokeWidth={1.4} />
      ))}
      <Wall x1={60} y1={168} x2={580} y2={168} />
      <Arr x1={300} y1={118} x2={380} y2={118} tone="work" w={ARROW.main} />
      <Tx x={340} y={140} bold size={FONT.title}>
        {l.fd}
      </Tx>
      {/* 정면에서 본 모습 */}
      <path d="M500,72V50Q502,44 512,44L520,24H552L560,44Q570,44 572,50V72Z" className="fill-hot/25 stroke-ink" strokeWidth={1.6} />
      <Tx x={536} y={92}>
        {l.area}
      </Tx>
    </Svg>
  );
}

/** 같은 평판, 작은 Re와 큰 Re에서 점성의 영향이 미치는 범위 */
function PlateRegimes(l: L) {
  const panel = (x0: number, low: boolean) => {
    const [pa, pb] = [x0 + 60, x0 + 220];
    const yc = 126;
    const th = (x: number) => (low ? 14 + 3.3 * Math.sqrt(Math.max(0, x - pa)) : 1.6 * Math.sqrt(Math.max(0, x - pa)));
    const xs = range(pa, x0 + 270, 40);
    const zone = low
      ? `M${pa - 18},${yc}` + xs.map((x) => `L${x},${yc - th(Math.min(x, pb + 20))}`).join("") + [...xs].reverse().map((x) => `L${x},${yc + th(Math.min(x, pb + 20))}`).join("") + "Z"
      : `M${pa},${yc}` + xs.map((x) => `L${x},${yc - th(Math.min(x, pb)) * (x > pb ? 0.9 : 1)}`).join("") + [...xs].reverse().map((x) => `L${x},${yc + th(Math.min(x, pb)) * (x > pb ? 0.9 : 1)}`).join("") + "Z";
    const bend = (d: number, sg: 1 | -1): P[] =>
      low
        ? [[x0 + 10, yc + sg * d], [pa - 20, yc + sg * (d + 3)], [pa + 60, yc + sg * (d + 16)], [pb, yc + sg * (d + 20)], [x0 + 275, yc + sg * (d + 22)]]
        : [[x0 + 10, yc + sg * d], [pb, yc + sg * (d + 2)], [x0 + 275, yc + sg * (d + 2)]];
    return (
      <g>
        <Tx x={x0 + 140} y={24} bold size={FONT.title}>
          {low ? l.low : l.high}
        </Tx>
        <path d={zone} className={WAKE} />
        {[30, 62].map((d) => ([1, -1] as const).map((sg) => <Stream key={`${d}${sg}`} pts={bend(d, sg)} arrow={0.1} />))}
        <rect x={pa} y={yc - 2} width={pb - pa} height={4} className="fill-ink" />
        <Dim x1={pa} y1={yc + 92} x2={pb} y2={yc + 92} />
        <Tx x={(pa + pb) / 2} y={yc + 108} tone="mute" size={FONT.note}>
          {l.l}
        </Tx>
      </g>
    );
  };
  return (
    <Svg w={590} h={244} label={`${l.low}, ${l.high}`}>
      {panel(0, true)}
      {panel(300, false)}
      <line x1={293} y1={40} x2={293} y2={226} className="stroke-line" strokeWidth={1} />
      <Arr x1={10} y1={20} x2={46} y2={20} tone="mass" w={ARROW.main} />
      <Tx x={52} y={24} a="start">
        {l.u}
      </Tx>
      <Lead x1={470} y1={118} x2={498} y2={62} />
      <Tx x={502} y={58} a="start" tone="mute" size={FONT.note}>
        {l.viscous}
      </Tx>
    </Svg>
  );
}

/** 평판 층류 경계층의 두 위치(x와 4x)에서 본 속도 분포 */
function BlStation(l: L) {
  const yw = 180;
  const x0 = 60;
  const xe = 560;
  const delta = (x: number) => 4.5 * Math.sqrt(Math.max(0, x - x0));
  const s1 = x0 + 100;
  const s2 = x0 + 400;
  const U = 66;
  const prof = (xs: number) => (t: number) => {
    const s = Math.min(1, ((1 - t) * (yw - 50)) / delta(xs));
    return U * (2 * s - s * s);
  };
  const edge = range(x0, xe, 60).map((x) => [x, yw - delta(x)] as P);
  return (
    <Svg w={590} h={248} label={`${l.u}, ${l.x1}, ${l.x2}`}>
      <path d={poly(edge) + `V${yw}H${x0}Z`} className={LIQUID} />
      <path d={poly(edge)} className="fill-none stroke-ink" strokeWidth={1.4} strokeDasharray={DASH.aux} />
      <Wall x1={x0} y1={yw} x2={xe} y2={yw} />
      {[72, 108, 144].map((y) => (
        <Arr key={y} x1={8} y1={y} x2={50} y2={y} tone="mass" />
      ))}
      <Tx x={30} y={58}>
        {l.u}
      </Tx>
      <FineProfile x0={s1} y0={50} y1={yw} u={prof(s1)} n={6} />
      <FineProfile x0={s2} y0={50} y1={yw} u={prof(s2)} n={6} />
      <Tx x={s2 - 6} y={58} a="end">
        {l.y}
      </Tx>
      <Tx x={330} y={yw - delta(330) - 10}>
        {l.delta}
      </Tx>
      <Dim x1={x0} y1={198} x2={s1} y2={198} />
      <Tx x={(x0 + s1) / 2} y={214} tone="mute" size={FONT.note}>
        {l.x1}
      </Tx>
      <Dim x1={x0} y1={226} x2={s2} y2={226} />
      <Tx x={(x0 + s2) / 2} y={242} tone="mute" size={FONT.note}>
        {l.x2}
      </Tx>
    </Svg>
  );
}

/** 평판 벽면 전단응력: 앞쪽이 크고 하류로 갈수록 작아짐 */
function PlateShear(l: L) {
  const yw = 150;
  const [pa, pb] = [80, 500];
  const delta = (x: number) => 3.6 * Math.sqrt(Math.max(0, x - pa));
  const edge = range(pa, pb, 50).map((x) => [x, yw - delta(x)] as P);
  return (
    <Svg w={580} h={236} label={`${l.u}, ${l.tau}, ${l.fd}`}>
      <path d={poly(edge) + `V${yw}H${pa}Z`} className={LIQUID} />
      <path d={poly(edge)} className="fill-none stroke-ink" strokeWidth={1.4} strokeDasharray={DASH.aux} />
      <Wall x1={pa} y1={yw} x2={pb} y2={yw} />
      {[60, 92, 124].map((y) => (
        <Arr key={y} x1={10} y1={y} x2={62} y2={y} tone="mass" />
      ))}
      <Tx x={36} y={46}>
        {l.u}
      </Tx>
      {[96, 160, 240, 340, 460].map((x) => {
        const len = Math.max(14, 60 / Math.sqrt((x - pa) / 16));
        return <Arr key={x} x1={x} y1={yw - 7} x2={x + len} y2={yw - 7} tone="work" w={FINE} />;
      })}
      <Lead x1={196} y1={82} x2={124} y2={yw - 12} />
      <Tx x={200} y={80} a="start">
        {l.tau}
      </Tx>
      <Arr x1={250} y1={yw + 32} x2={340} y2={yw + 32} tone="work" w={ARROW.main} />
      <Tx x={348} y={yw + 36} a="start" bold>
        {l.fd}
      </Tx>
      <Dim x1={pa} y1={yw + 60} x2={pb} y2={yw + 60} />
      <Tx x={(pa + pb) / 2} y={yw + 78} tone="mute" size={FONT.note}>
        {l.l}
      </Tx>
    </Svg>
  );
}

/** 수직 평판·원기둥·나란한 평판의 흐름과 후류 */
function ThreeBodies(l: L) {
  const cy = 112;
  const names = [l.normal, l.cyl, l.parallel];
  const cx = [110, 310, 500];
  return (
    <Svg w={600} h={210} label={names.join(", ")}>
      {cx.map((x, k) => (
        <Tx key={k} x={x} y={26} bold size={FONT.title}>
          {names[k]}
        </Tx>
      ))}
      {/* 수직 평판 */}
      <path d={`M${cx[0]},${cy - 36}L${cx[0] + 90},${cy - 48}V${cy + 48}L${cx[0]},${cy + 36}Z`} className={WAKE} />
      {([1, -1] as const).map((s) => (
        <g key={s}>
          <Stream pts={[[20, cy + s * 16], [70, cy + s * 22], [cx[0] - 4, cy + s * 40], [cx[0] + 40, cy + s * 52], [cx[0] + 90, cy + s * 54]]} arrow={0.2} />
          <Stream pts={[[20, cy + s * 50], [cx[0], cy + s * 62], [cx[0] + 90, cy + s * 66]]} arrow={0.2} />
        </g>
      ))}
      <rect x={cx[0] - 3} y={cy - 36} width={6} height={72} className={SOLID} strokeWidth={1.4} />
      <line x1={205} y1={40} x2={205} y2={200} className="stroke-line" strokeWidth={1} />
      {/* 원기둥 */}
      <path d={`M${cx[1] + 6},${cy - 26}L${cx[1] + 90},${cy - 32}V${cy + 32}L${cx[1] + 6},${cy + 26}Z`} className={WAKE} />
      {([1, -1] as const).map((s) => (
        <g key={s}>
          <Stream pts={[[220, cy + s * 12], [cx[1] - 34, cy + s * 18], [cx[1], cy + s * 34], [cx[1] + 40, cy + s * 36], [cx[1] + 90, cy + s * 38]]} arrow={0.2} />
          <Stream pts={[[220, cy + s * 52], [cx[1], cy + s * 60], [cx[1] + 90, cy + s * 62]]} arrow={0.2} />
        </g>
      ))}
      <circle cx={cx[1]} cy={cy} r={26} className={SOLID} strokeWidth={LINE} />
      <line x1={405} y1={40} x2={405} y2={200} className="stroke-line" strokeWidth={1} />
      {/* 나란한 평판 */}
      <path d={`M${cx[2] - 50},${cy}L${cx[2] + 50},${cy - 9}H${cx[2] + 88}V${cy + 9}H${cx[2] + 50}Z`} className={WAKE} />
      {([1, -1] as const).map((s) => (
        <g key={s}>
          <Stream pts={[[418, cy + s * 18], [592, cy + s * 20]]} arrow={0.2} />
          <Stream pts={[[418, cy + s * 52], [592, cy + s * 52]]} arrow={0.2} />
        </g>
      ))}
      <rect x={cx[2] - 50} y={cy - 2} width={100} height={4} className="fill-ink" />
      <Arr x1={20} y1={186} x2={70} y2={186} tone="mass" w={ARROW.main} />
      <Tx x={78} y={190} a="start">
        {l.u}
      </Tx>
    </Svg>
  );
}

/** 받음각을 준 대칭 날개와 받음각 0°의 휜 날개 */
function AirfoilAlpha(l: L) {
  const c: P = [140, 120];
  const len = 170;
  const deg = 10;
  const rad = (deg * Math.PI) / 180;
  const rot = ([x, y]: P): P => [c[0] + (x - c[0]) * Math.cos(rad) - (y - c[1]) * Math.sin(rad), c[1] + (x - c[0]) * Math.sin(rad) + (y - c[1]) * Math.cos(rad)];
  const le = rot([c[0] - len / 2, c[1]]);
  const te = rot([c[0] + len / 2, c[1]]);
  const R = 200;
  const camber = "M0,0C2,-20 45,-34 85,-28C125,-22 152,-2 170,6C140,10 50,14 22,12C8,11 0,7 0,0Z";
  return (
    <Svg w={600} h={214} label={`${l.sym}, ${l.camber}`}>
      <Tx x={150} y={24} bold size={FONT.title}>
        {l.sym}
      </Tx>
      <Tx x={460} y={24} bold size={FONT.title}>
        {l.camber}
      </Tx>
      {/* 대칭 날개 + 받음각 */}
      <line x1={le[0]} y1={le[1]} x2={le[0] + R + 14} y2={le[1]} className="stroke-mute" strokeWidth={1.3} strokeDasharray={DASH.aux} />
      <line x1={le[0]} y1={le[1]} x2={le[0] + (R + 14) * Math.cos(rad)} y2={le[1] + (R + 14) * Math.sin(rad)} className="stroke-ink" strokeWidth={1.3} strokeDasharray={DASH.aux} />
      <path d={foilPath(c[0] - len / 2, c[1], len, 0.14)} transform={`rotate(${deg} ${c[0]} ${c[1]})`} className={BOX} strokeWidth={LINE} />
      <path d={`M${le[0] + R},${le[1]}A${R},${R} 0 0 1 ${le[0] + R * Math.cos(rad)},${le[1] + R * Math.sin(rad)}`} className="fill-none stroke-ink" strokeWidth={1.3} />
      <Tx x={le[0] + R + 8} y={le[1] + 22} a="start">
        {l.alpha}
      </Tx>
      <Tx x={te[0] - 4} y={te[1] + 26} a="end" tone="mute" size={FONT.note}>
        {l.chord}
      </Tx>
      <Arr x1={c[0]} y1={c[1] - 4} x2={c[0]} y2={44} tone="work" w={ARROW.main} />
      <Tx x={c[0] + 8} y={56} a="start" bold>
        {l.lift}
      </Tx>
      <Arr x1={8} y1={170} x2={56} y2={170} tone="mass" w={ARROW.main} />
      <Tx x={64} y={174} a="start">
        {l.u}
      </Tx>
      <line x1={318} y1={40} x2={318} y2={204} className="stroke-line" strokeWidth={1} />
      {/* 휜 날개, 받음각 0 */}
      <g transform="translate(372,128)">
        <line x1={-10} y1={0} x2={190} y2={0} className="stroke-mute" strokeWidth={1.3} strokeDasharray={DASH.aux} />
        <path d={camber} className={BOX} strokeWidth={LINE} />
      </g>
      <Arr x1={457} y1={118} x2={457} y2={62} tone="work" w={ARROW.main} />
      <Tx x={465} y={74} a="start" bold>
        {l.lift}
      </Tx>
      <Arr x1={326} y1={170} x2={362} y2={170} tone="mass" w={ARROW.main} />
    </Svg>
  );
}

export const FIGURES: Record<keyof typeof LABELS, (l: L) => ReactNode> = {
  "f2-element-flux": ElementFlux,
  "f2-stream-tube": StreamTube,
  "f2-corner-flow": CornerFlow,
  "f2-half-body": HalfBody,
  "f2-cylinder-flow": CylinderFlow,
  "f2-pipe-laminar": PipeLaminar,
  "f2-pipe-dp": PipeDp,
  "f2-re-regimes": ReRegimes,
  "f2-fr-ma": FrMa,
  "f2-scales": Scales,
  "f2-dye-pipe": DyePipe,
  "f2-pipe-force": PipeForce,
  "f2-turb-probe": TurbProbe,
  "f2-rough-pipe": RoughPipe,
  "f2-duct-orifice": DuctOrifice,
  "f2-car-drag": CarDrag,
  "f2-plate-regimes": PlateRegimes,
  "f2-bl-station": BlStation,
  "f2-plate-shear": PlateShear,
  "f2-three-bodies": ThreeBodies,
  "f2-airfoil-alpha": AirfoilAlpha,
};
