import type { ReactNode } from "react";
import { ARROW, Arr, BOX, DASH, FONT, LINE, LIQUID, Profile, Stream, Svg, Tx, Wall } from "./kit";

/**
 * 유체역학 개념 도식 (6~9장). 모양은 여기서 그리고, 그림 속 글자는 YAML의 labels에서 받습니다.
 * 색 규칙: 속도·유체 흐름 = 파랑(tone "mass"), 힘 = 보라(tone "work"), 압력 = 주황(tone "heat"),
 * 고체 벽 = 빗금 친 실선(Wall), 검사체적 경계 = 점선(DASH.cv), 액체 = fill-cool/15.
 */
type L = Record<string, string>;
type P = [number, number];
export type FluidBFigure = "fluid-element" | "element-forces" | "plate-flows" | "potential-flows" | "model-prototype" | "pipe-entrance" | "pipe-profiles" | "pipe-loss" | "drag-lift" | "boundary-layer" | "separation";

const SOLID = "fill-soft stroke-ink";
const AUX = "fill-none stroke-mute";
const FINE = 1.8;

/** 치수선: 양 끝에 짧은 눈금이 달린 mute 선 */
function Dim({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const nx = (-(y2 - y1) / len) * 4;
  const ny = ((x2 - x1) / len) * 4;
  return <path d={`M${x1},${y1}L${x2},${y2}M${x1 - nx},${y1 - ny}l${2 * nx},${2 * ny}M${x2 - nx},${y2 - ny}l${2 * nx},${2 * ny}`} className={AUX} strokeWidth={1.3} />;
}

/** 타원 둘레의 점들(닫힌 유선용). dir = 1이면 화면에서 시계 방향 */
function ring(cx: number, cy: number, rx: number, ry: number, dir: 1 | -1, start = 0, n = 32): P[] {
  return Array.from({ length: n + 1 }, (_, k) => {
    const a = start + (dir * 2 * Math.PI * k) / n;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)] as P;
  });
}

/** 3차 베지어 위의 점과 단위 접선 */
function bez(p: [P, P, P, P], t: number): { x: number; y: number; tx: number; ty: number } {
  const m = 1 - t;
  const f = (i: 0 | 1) => m * m * m * p[0][i] + 3 * m * m * t * p[1][i] + 3 * m * t * t * p[2][i] + t * t * t * p[3][i];
  const g = (i: 0 | 1) => 3 * m * m * (p[1][i] - p[0][i]) + 6 * m * t * (p[2][i] - p[1][i]) + 3 * t * t * (p[3][i] - p[2][i]);
  const len = Math.hypot(g(0), g(1));
  return { x: f(0), y: f(1), tx: g(0) / len, ty: g(1) / len };
}

/** kit의 Profile과 같은 모양. 벽 가까이를 촘촘히 찍어 급한 기울기(난류)도 매끈하게 그립니다 */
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

/** 유선형 물체(앞은 둥글고 뒤는 뾰족). 길이 len, 최대 두께는 약 0.3 len */
function teardrop(x0: number, cy: number, len: number) {
  const t = 0.3 * len;
  return `M${x0},${cy}C${x0},${cy - 0.75 * t} ${x0 + 0.45 * len},${cy - 0.62 * t} ${x0 + len},${cy}C${x0 + 0.45 * len},${cy + 0.62 * t} ${x0},${cy + 0.75 * t} ${x0},${cy}Z`;
}

// ── 6장 ────────────────────────────────────────────────
function FluidElement(l: L) {
  const cx = [70, 210, 350, 490];
  const cy = 108;
  const s = 46;
  const h = s / 2;
  const names = [l.translate, l.stretch, l.rotate, l.shear];
  const sq = (x: number, y: number) => <rect x={x - h} y={y - h} width={s} height={s} className={AUX} strokeWidth={1.5} strokeDasharray={DASH.aux} />;
  const rot = (-25 * Math.PI) / 180;
  const corner = (x: number, y: number, k: number): string => {
    const [px, py] = [
      [-h, -h],
      [h, -h],
      [h, h],
      [-h, h],
    ][k];
    return `${x + px * Math.cos(rot) - py * Math.sin(rot)},${y + px * Math.sin(rot) + py * Math.cos(rot)}`;
  };
  const al = (14 * Math.PI) / 180;
  const a: P = [s * Math.cos(al), -s * Math.sin(al)];
  const b: P = [s * Math.sin(al), -s * Math.cos(al)];
  const o: P = [cx[3] - h - 5, cy + h + 5];
  return (
    <Svg w={560} h={178} label={names.join(", ")}>
      {cx.map((x, k) => (
        <Tx key={k} x={x} y={26} bold size={FONT.title}>
          {names[k]}
        </Tx>
      ))}
      {/* 병진 */}
      {sq(cx[0] - 25, cy + 15)}
      <rect x={cx[0] + 25 - h} y={cy - 15 - h} width={s} height={s} className={BOX} strokeWidth={LINE} />
      <Arr x1={cx[0] - 25} y1={cy + 15} x2={cx[0] + 25} y2={cy - 15} tone="mass" />
      {/* 선형 변형 */}
      {sq(cx[1], cy)}
      <rect x={cx[1] - 35} y={cy - 15} width={70} height={30} className={BOX} strokeWidth={LINE} />
      <Arr x1={cx[1] + 39} y1={cy} x2={cx[1] + 60} y2={cy} tone="mass" w={FINE} />
      <Arr x1={cx[1] - 39} y1={cy} x2={cx[1] - 60} y2={cy} tone="mass" w={FINE} />
      {/* 회전 */}
      {sq(cx[2], cy)}
      <path d={`M${[0, 1, 2, 3].map((k) => corner(cx[2], cy, k)).join("L")}Z`} className={BOX} strokeWidth={LINE} />
      <Stream pts={Array.from({ length: 9 }, (_, k) => {
        const t = ((8 - 6.5 * k) * Math.PI) / 180;
        return [cx[2] + 46 * Math.cos(t), cy + 46 * Math.sin(t)] as P;
      })} arrow={0.999} />
      {/* 각 변형 */}
      <rect x={o[0]} y={o[1] - s} width={s} height={s} className={AUX} strokeWidth={1.5} strokeDasharray={DASH.aux} />
      <path d={`M${o[0]},${o[1]}l${a[0]},${a[1]}l${b[0]},${b[1]}l${-a[0]},${-a[1]}Z`} className={BOX} strokeWidth={LINE} />
    </Svg>
  );
}

function ElementForces(l: L) {
  const cx = 205;
  const cy = 125;
  const h = 62;
  const n = 44;
  return (
    <Svg w={520} h={250} label={`${l.normal}, ${l.shear}, ${l.body}`}>
      <rect x={cx - h} y={cy - h} width={2 * h} height={2 * h} className={BOX} strokeWidth={LINE} />
      {/* 수직응력: 면에 수직 */}
      <Arr x1={cx + h + 2} y1={cy} x2={cx + h + n} y2={cy} tone="heat" />
      <Arr x1={cx - h - 2} y1={cy} x2={cx - h - n} y2={cy} tone="heat" />
      <Arr x1={cx} y1={cy - h - 2} x2={cx} y2={cy - h - n} tone="heat" />
      <Arr x1={cx} y1={cy + h + 2} x2={cx} y2={cy + h + n} tone="heat" />
      {/* 전단응력: 면을 따라 */}
      <Arr x1={cx + h + 11} y1={cy - 10} x2={cx + h + 11} y2={cy - 52} tone="work" />
      <Arr x1={cx + 10} y1={cy - h - 11} x2={cx + 52} y2={cy - h - 11} tone="work" />
      <Arr x1={cx - h - 11} y1={cy + 10} x2={cx - h - 11} y2={cy + 52} tone="work" />
      <Arr x1={cx - 10} y1={cy + h + 11} x2={cx - 52} y2={cy + h + 11} tone="work" />
      {/* 체적력 */}
      <circle cx={cx} cy={cy - 26} r={3} className="fill-ink" />
      <Arr x1={cx} y1={cy - 26} x2={cx} y2={cy + 12} tone="ink" />
      <Tx x={cx} y={cy + 31}>
        {l.body}
      </Tx>
      <Tx x={cx + h + n + 8} y={cy + 4} a="start">
        {l.normal}
      </Tx>
      <Tx x={cx + h + 22} y={cy - 34} a="start">
        {l.shear}
      </Tx>
      {/* 크기 */}
      <Tx x={cx - h + 8} y={cy + h - 9} a="start" tone="mute" size={FONT.note}>
        {l.dx}
      </Tx>
      <Tx x={cx - h + 8} y={cy - h + 18} a="start" tone="mute" size={FONT.note}>
        {l.dy}
      </Tx>
    </Svg>
  );
}

function PlateFlows(l: L) {
  const px = [10, 300];
  const yt = 72;
  const yb = 162;
  return (
    <Svg w={580} h={192} label={`${l.couette}, ${l.poiseuille}`}>
      {px.map((x, k) => (
        <g key={k}>
          <Tx x={x + 140} y={22} bold size={FONT.title}>
            {k === 0 ? l.couette : l.poiseuille}
          </Tx>
          <rect x={x + 20} y={yt} width={240} height={yb - yt} className={LIQUID} />
          {k === 0 ? <rect x={x + 20} y={yt - 12} width={240} height={12} className={SOLID} strokeWidth={LINE} /> : <Wall x1={x + 20} y1={yt} x2={x + 260} y2={yt} side={-1} />}
          <Wall x1={x + 20} y1={yb} x2={x + 260} y2={yb} />
          <Arr x1={x + 40} y1={46} x2={x + 110} y2={46} tone={k === 0 ? "mass" : "heat"} w={ARROW.main} />
          <Tx x={x + 119} y={50} a="start">
            {k === 0 ? l.u : l.dpdx}
          </Tx>
          <Profile x0={x + 96} y0={yt} y1={yb} u={k === 0 ? (t) => 100 * (1 - t) : (t) => 400 * t * (1 - t)} />
          <Dim x1={x + 58} y1={yt + 2} x2={x + 58} y2={yb - 2} />
          <Tx x={x + 50} y={(yt + yb) / 2 + 4} a="end" tone="mute" size={FONT.note}>
            {l.h}
          </Tx>
        </g>
      ))}
    </Svg>
  );
}

function PotentialFlows(l: L) {
  const cx = [95, 285, 475];
  const cy = 116;
  const names = [l.uniform, l.source, l.vortex];
  return (
    <Svg w={570} h={196} label={names.join(", ")}>
      {cx.map((x, k) => (
        <Tx key={k} x={x} y={24} bold size={FONT.title}>
          {names[k]}
        </Tx>
      ))}
      {[-52, -26, 0, 26, 52].map((d) => (
        <Stream key={d} pts={[[cx[0] - 70, cy + d], [cx[0] + 70, cy + d]]} arrow={0.62} />
      ))}
      {Array.from({ length: 8 }, (_, k) => {
        const a = (k * Math.PI) / 4 + Math.PI / 8;
        return <Stream key={k} pts={[[cx[1] + 7 * Math.cos(a), cy + 7 * Math.sin(a)], [cx[1] + 64 * Math.cos(a), cy + 64 * Math.sin(a)]]} arrow={0.66} />;
      })}
      <circle cx={cx[1]} cy={cy} r={4} className="fill-ink" />
      {[22, 43, 64].map((r, k) => (
        <Stream key={r} pts={ring(cx[2], cy, r, r, -1, (k * 2 * Math.PI) / 3 + 0.4)} arrow={16.5 / 32} />
      ))}
      <circle cx={cx[2]} cy={cy} r={4} className="fill-ink" />
    </Svg>
  );
}

// ── 7장 ────────────────────────────────────────────────
function ModelPrototype(l: L) {
  const cy = 96;
  const body = (x0: number, len: number, name: string) => (
    <g>
      <Tx x={x0 + len / 2} y={24} bold size={FONT.title}>
        {name}
      </Tx>
      {[-1, 1].map((s) => (
        <Stream
          key={s}
          pts={[
            [x0 - 0.6 * len, cy + s * 0.13 * len],
            [x0 - 0.15 * len, cy + s * 0.17 * len],
            [x0 + 0.3 * len, cy + s * 0.27 * len],
            [x0 + 0.8 * len, cy + s * 0.17 * len],
            [x0 + 1.25 * len, cy + s * 0.11 * len],
          ]}
          arrow={0.93}
        />
      ))}
      <Arr x1={x0 - 0.6 * len} y1={cy} x2={x0 - 0.1 * len} y2={cy} tone="mass" />
      <path d={teardrop(x0, cy, len)} className={BOX} strokeWidth={LINE} />
    </g>
  );
  const conds = [l.geo, l.kin, l.dyn];
  return (
    <Svg w={580} h={212} label={`${l.model}, ${l.prototype}`}>
      {body(95, 76, l.model)}
      {body(322, 186, l.prototype)}
      {conds.map((c, k) => (
        <g key={k}>
          <rect x={20 + 184 * k} y={162} width={172} height={34} rx={6} className="fill-soft stroke-line" strokeWidth={1.5} />
          <Tx x={106 + 184 * k} y={183}>
            {c}
          </Tx>
        </g>
      ))}
    </Svg>
  );
}

// ── 8장 ────────────────────────────────────────────────
function PipeEntrance(l: L) {
  const xa = 54;
  const xe = 330;
  const xb = 585;
  const yt = 62;
  const yb = 162;
  const r = (yb - yt) / 2;
  const edge = (s: 1 | -1) =>
    "M" +
    Array.from({ length: 29 }, (_, k) => {
      const x = xa + ((xe - xa) * k) / 28;
      const d = r * Math.sqrt(k / 28);
      return `${x},${s === 1 ? yt + d : yb - d}`;
    }).join("L");
  const dev = (t: number) => {
    const s = Math.min(1, (1 - Math.abs(2 * t - 1)) / 0.66);
    return 50 * (2 * s - s * s);
  };
  return (
    <Svg w={600} h={212} label={`${l.entrance}, ${l.developed}`}>
      <rect x={xa} y={yt} width={xb - xa} height={yb - yt} className={LIQUID} />
      <Wall x1={xa} y1={yt} x2={xb} y2={yt} side={-1} />
      <Wall x1={xa} y1={yb} x2={xb} y2={yb} />
      <path d={edge(1)} className="fill-none stroke-ink" strokeWidth={1.4} strokeDasharray={DASH.aux} />
      <path d={edge(-1)} className="fill-none stroke-ink" strokeWidth={1.4} strokeDasharray={DASH.aux} />
      <line x1={xe} y1={30} x2={xe} y2={196} className="stroke-mute" strokeWidth={1.3} strokeDasharray={DASH.aux} />
      <Profile x0={8} y0={yt + 8} y1={yb - 8} u={() => 36} n={5} />
      <FineProfile x0={182} y0={yt} y1={yb} u={dev} />
      <Profile x0={426} y0={yt} y1={yb} u={(t) => 288 * t * (1 - t)} n={8} />
      <Tx x={(xa + xe) / 2} y={36}>
        {l.entrance}
      </Tx>
      <Tx x={(xe + xb) / 2} y={36}>
        {l.developed}
      </Tx>
      <Dim x1={xa} y1={186} x2={xe - 4} y2={186} />
      <Tx x={(xa + xe) / 2} y={204} tone="mute" size={FONT.note}>
        {l.le}
      </Tx>
      <Tx x={(xe + xb) / 2} y={190} tone="mute" size={FONT.note}>
        {l.profile}
      </Tx>
    </Svg>
  );
}

function PipeProfiles(l: L) {
  const px = [10, 300];
  const yt = 62;
  const yb = 162;
  const mean = 66;
  const umax = [2 * mean, mean / 0.817];
  return (
    <Svg w={580} h={204} label={`${l.laminar}, ${l.turbulent}`}>
      {px.map((x, k) => (
        <g key={k}>
          <Tx x={x + 142} y={24} bold size={FONT.title}>
            {k === 0 ? l.laminar : l.turbulent}
          </Tx>
          <rect x={x + 15} y={yt} width={255} height={yb - yt} className={LIQUID} />
          <Wall x1={x + 15} y1={yt} x2={x + 270} y2={yt} side={-1} />
          <Wall x1={x + 15} y1={yb} x2={x + 270} y2={yb} />
          <FineProfile x0={x + 45} y0={yt} y1={yb} u={k === 0 ? (t) => umax[0] * 4 * t * (1 - t) : (t) => umax[1] * Math.pow(1 - Math.abs(2 * t - 1), 1 / 7)} />
          <line x1={x + 45 + mean} y1={yt - 12} x2={x + 45 + mean} y2={yb + 14} className="stroke-mute" strokeWidth={1.5} strokeDasharray={DASH.aux} />
          <Tx x={x + 45 + mean} y={yb + 30} tone="mute" size={FONT.note}>
            {l.mean}
          </Tx>
          <Tx x={x + 45 + umax[k] + 8} y={(yt + yb) / 2 + 4} a="start">
            {k === 0 ? l.umax : (l.umaxT ?? l.umax)}
          </Tx>
        </g>
      ))}
    </Svg>
  );
}

function PipeLoss(l: L) {
  const yt = 82;
  const yb = 110;
  const yc = (yt + yb) / 2;
  const x0 = 70;
  const [s1, s2] = [100, 320];
  const xv = 405;
  const [xl, xr] = [486, 514];
  const ye = 208;
  return (
    <Svg w={600} h={240} label={`${l.major}, ${l.minor}`}>
      <path d={`M${x0},${yt}H${xl}A28,28 0 0 1 ${xr},${yb}V${ye}H${xl}V${yb}H${x0}Z`} className={LIQUID} />
      <path d={`M${x0},${yt}H${xl}A28,28 0 0 1 ${xr},${yb}V${ye}M${x0},${yb}H${xl}V${ye}`} className="fill-none stroke-ink" strokeWidth={LINE} />
      {/* 밸브 */}
      <line x1={xv} y1={yc} x2={xv} y2={yt - 16} className="stroke-ink" strokeWidth={LINE} />
      <line x1={xv - 11} y1={yt - 16} x2={xv + 11} y2={yt - 16} className="stroke-ink" strokeWidth={LINE} />
      <path d={`M${xv - 13},${yt - 4}L${xv + 13},${yb + 4}V${yt - 4}L${xv - 13},${yb + 4}Z`} className={SOLID} strokeWidth={LINE} strokeLinejoin="round" />
      {/* 단면 1·2 */}
      {[s1, s2].map((x, k) => (
        <g key={k}>
          <line x1={x} y1={yt - 8} x2={x} y2={yb + 8} className="stroke-mute" strokeWidth={1.5} strokeDasharray={DASH.aux} />
          <Tx x={x} y={yb + 22} bold size={FONT.title}>
            {String(k + 1)}
          </Tx>
          <Tx x={x} y={yt - 16}>
            {k === 0 ? l.p1 : l.p2}
          </Tx>
        </g>
      ))}
      <Arr x1={s1 + 60} y1={yc} x2={s1 + 160} y2={yc} tone="mass" w={ARROW.main} />
      <Arr x1={(xl + xr) / 2} y1={ye - 34} x2={(xl + xr) / 2} y2={ye + 22} tone="mass" w={ARROW.main} />
      {/* 치수 */}
      <Dim x1={s1} y1={yb + 36} x2={s2} y2={yb + 36} />
      <Tx x={(s1 + s2) / 2} y={yb + 54} tone="mute" size={FONT.note}>
        {l.l}
      </Tx>
      <Dim x1={x0 - 14} y1={yt} x2={x0 - 14} y2={yb} />
      <Tx x={x0 - 22} y={yc + 4} a="end" tone="mute" size={FONT.note}>
        {l.d}
      </Tx>
      {/* 손실 이름 */}
      <Tx x={(s1 + s2) / 2} y={36} bold size={FONT.title}>
        {l.major}
      </Tx>
      <path d={`M${s1 + 14},${44}V${52}H${s2 - 14}V${44}`} className={AUX} strokeWidth={1.3} />
      <Tx x={455} y={30} bold size={FONT.title}>
        {l.minor}
      </Tx>
      <path d={`M${440},${37}L${xv + 6},${yt - 22}M${470},${37}L${xr - 9},${yt + 2}`} className={AUX} strokeWidth={1.3} />
    </Svg>
  );
}

// ── 9장 ────────────────────────────────────────────────
function DragLift(l: L) {
  const up1: [P, P, P, P] = [[200, 140], [202, 120], [245, 106], [285, 112]];
  const up2: [P, P, P, P] = [[285, 112], [325, 118], [352, 138], [370, 146]];
  const foil = "M200,140C202,120 245,106 285,112C325,118 352,138 370,146C340,150 250,154 222,152C208,151 200,147 200,140Z";
  const suction: [[P, P, P, P], number, number][] = [
    [up1, 0.22, 24],
    [up1, 0.5, 34],
    [up1, 0.78, 30],
    [up2, 0.3, 22],
    [up2, 0.56, 16],
  ];
  const o: P = [285, 132];
  return (
    <Svg w={560} h={232} label={`${l.drag}, ${l.lift}`}>
      {/* 다가오는 흐름 */}
      {[112, 138, 164].map((y) => (
        <Arr key={y} x1={24} y1={y} x2={110} y2={y} tone="mass" />
      ))}
      <Tx x={67} y={94}>
        {l.flow}
      </Tx>
      <path d={foil} className={BOX} strokeWidth={LINE} />
      {/* 압력: 윗면은 흡입(바깥쪽), 아랫면은 표면을 누름 */}
      {suction.map(([seg, t, len], k) => {
        const p = bez(seg, t);
        return <Arr key={k} x1={p.x + p.ty * 3} y1={p.y - p.tx * 3} x2={p.x + p.ty * (len + 3)} y2={p.y - p.tx * (len + 3)} tone="heat" w={FINE} />;
      })}
      {[
        [226, 22],
        [250, 20],
        [274, 17],
      ].map(([x, len]) => (
        <Arr key={x} x1={x} y1={157 + len} x2={x} y2={157} tone="heat" w={FINE} />
      ))}
      <Tx x={262} y={56} a="end">
        {l.pressure}
      </Tx>
      {/* 벽면 전단: 표면을 따라 하류 쪽 */}
      <Arr x1={296} y1={159} x2={326} y2={157.5} tone="work" w={FINE} />
      <Arr x1={334} y1={157} x2={364} y2={153.5} tone="work" w={FINE} />
      <Tx x={330} y={177}>
        {l.shear}
      </Tx>
      {/* 합력의 두 성분 */}
      <Arr x1={o[0]} y1={o[1]} x2={o[0]} y2={26} tone="work" w={ARROW.main} />
      <Arr x1={o[0]} y1={o[1]} x2={396} y2={o[1]} tone="work" w={ARROW.main} />
      <circle cx={o[0]} cy={o[1]} r={3.5} className="fill-ink" />
      <Tx x={o[0] + 10} y={36} a="start" bold size={FONT.title}>
        {l.lift}
      </Tx>
      <Tx x={404} y={o[1] + 5} a="start" bold size={FONT.title}>
        {l.drag}
      </Tx>
      <Dim x1={200} y1={200} x2={370} y2={200} />
      <Tx x={285} y={218} tone="mute" size={FONT.note}>
        {l.chord}
      </Tx>
    </Svg>
  );
}

function BoundaryLayer(l: L) {
  const yw = 172;
  const [x0, x1, x2, x3] = [70, 250, 330, 556];
  const delta = (x: number) => {
    if (x <= x1) return 2.98 * Math.sqrt(Math.max(0, x - x0));
    if (x <= x2) return 40 + 0.11 * (x - x1) + 0.00206 * (x - x1) ** 2;
    return 62 + 0.36 * (x - x2) - 0.00035 * (x - x2) ** 2;
  };
  const top = 38;
  const U = 60;
  const prof = (xs: number, turb: boolean) => (t: number) => {
    const s = Math.min(1, ((1 - t) * (yw - top)) / delta(xs));
    return turb ? U * Math.pow(s, 1 / 7) : U * (2 * s - s * s);
  };
  const xd = 392;
  return (
    <Svg w={600} h={212} label={`${l.laminar}, ${l.transition}, ${l.turbulent}`}>
      <path d={"M" + Array.from({ length: 82 }, (_, k) => x0 + ((x3 - x0) * k) / 81).map((x) => `${x},${yw - delta(x)}`).join("L") + `V${yw}H${x0}Z`} className={LIQUID} />
      <path d={"M" + Array.from({ length: 82 }, (_, k) => x0 + ((x3 - x0) * k) / 81).map((x) => `${x},${yw - delta(x)}`).join("L")} className="fill-none stroke-ink" strokeWidth={1.4} strokeDasharray={DASH.aux} />
      <Wall x1={x0} y1={yw} x2={x3} y2={yw} />
      {/* 자유흐름 */}
      {[64, 100, 136].map((y) => (
        <Arr key={y} x1={8} y1={y} x2={56} y2={y} tone="mass" />
      ))}
      <Tx x={32} y={44}>
        {l.u}
      </Tx>
      <FineProfile x0={176} y0={top} y1={yw} u={prof(176, false)} />
      <FineProfile x0={478} y0={top} y1={yw} u={prof(478, true)} />
      {/* 경계층 두께 */}
      <Dim x1={xd} y1={yw - 2} x2={xd} y2={yw - delta(xd) + 2} />
      <Tx x={xd + 8} y={yw - delta(xd) - 12} a="end">
        {l.delta}
      </Tx>
      {/* 구간 */}
      {[x1, x2].map((x) => (
        <line key={x} x1={x} y1={yw - delta(x)} x2={x} y2={yw + 34} className="stroke-mute" strokeWidth={1.3} strokeDasharray={DASH.aux} />
      ))}
      <Tx x={(x0 + x1) / 2} y={yw + 28}>
        {l.laminar}
      </Tx>
      <Tx x={(x1 + x2) / 2} y={yw + 28}>
        {l.transition}
      </Tx>
      <Tx x={(x2 + x3) / 2 - 20} y={yw + 28}>
        {l.turbulent}
      </Tx>
      <Arr x1={x3 + 2} y1={yw} x2={x3 + 36} y2={yw} tone="ink" w={1.6} />
      <Tx x={x3 + 38} y={yw + 20} a="end">
        {l.x}
      </Tx>
    </Svg>
  );
}

function Separation(l: L) {
  const cy = 128;
  const WAKE = "fill-mute/15";
  // 왼쪽: 원기둥
  const c: P = [92, cy];
  const r = 30;
  const sa = (100 * Math.PI) / 180; // 앞 정체점에서 잰 박리 각
  const sep = (s: 1 | -1): P => [c[0] - r * Math.cos(sa), c[1] + s * r * Math.sin(sa)];
  const inner = (s: 1 | -1): P[] => [
    [12, cy + s * 14],
    [45, cy + s * 17],
    [68, cy + s * 30],
    [88, cy + s * 36],
    [110, cy + s * 35],
    [160, cy + s * 37],
    [286, cy + s * 40],
  ];
  // 오른쪽: 유선형
  const bx = 345;
  const len = 150;
  const tail = bx + len;
  const slim = (s: 1 | -1): P[] => [
    [312, cy + s * 9],
    [336, cy + s * 14],
    [362, cy + s * 26],
    [395, cy + s * 29],
    [440, cy + s * 21],
    [478, cy + s * 10],
    [520, cy + s * 7],
    [588, cy + s * 7],
  ];
  const outer = (xa: number, xb: number, s: 1 | -1, bump: number): P[] => [
    [xa, cy + s * 62],
    [xa + (xb - xa) * 0.3, cy + s * (62 + bump)],
    [xa + (xb - xa) * 0.6, cy + s * (62 + bump)],
    [xb, cy + s * 64],
  ];
  return (
    <Svg w={600} h={222} label={`${l.bluff}, ${l.streamlined}`}>
      <Tx x={150} y={24} bold size={FONT.title}>
        {l.bluff}
      </Tx>
      <Tx x={450} y={24} bold size={FONT.title}>
        {l.streamlined}
      </Tx>
      {/* 뭉툭한 물체 */}
      <path d={`M${sep(-1)[0]},${sep(-1)[1]}L160,${cy - 37}L286,${cy - 40}V${cy + 40}L160,${cy + 37}L${sep(1)[0]},${sep(1)[1]}Z`} className={WAKE} />
      {([-1, 1] as const).map((s) => (
        <g key={s}>
          <Stream pts={outer(12, 286, s, 6)} arrow={0.12} />
          <Stream pts={inner(s)} arrow={0.1} />
        </g>
      ))}
      <Stream pts={[[12, cy], [c[0] - r - 1, cy]]} arrow={0.45} />
      <circle cx={c[0]} cy={c[1]} r={r} className={SOLID} strokeWidth={LINE} />
      <Stream pts={ring(148, cy - 15, 17, 10, 1, Math.PI)} arrow={0.25} w={1.5} />
      <Stream pts={ring(148, cy + 15, 17, 10, -1, Math.PI)} arrow={0.25} w={1.5} />
      <Stream pts={ring(196, cy + 12, 12, 8, -1, 0)} arrow={0.25} w={1.5} />
      <Stream pts={ring(226, cy - 13, 12, 8, 1, 0)} arrow={0.25} w={1.5} />
      {([-1, 1] as const).map((s) => (
        <circle key={s} cx={sep(s)[0]} cy={sep(s)[1]} r={3.5} className="fill-ink" />
      ))}
      <path d={`M${sep(-1)[0] + 3},${sep(-1)[1] - 4}L112,${cy - 46}`} className={AUX} strokeWidth={1.3} />
      <Tx x={116} y={cy - 44} a="start">
        {l.sep}
      </Tx>
      <Tx x={262} y={cy + 4}>
        {l.wake}
      </Tx>
      {/* 유선형 물체 */}
      <path d={`M${tail - 14},${cy - 5}L520,${cy - 7}H588V${cy + 7}H520L${tail - 14},${cy + 5}Z`} className={WAKE} />
      {([-1, 1] as const).map((s) => (
        <g key={s}>
          <Stream pts={outer(312, 588, s, 4)} arrow={0.12} />
          <Stream pts={slim(s)} arrow={0.06} />
        </g>
      ))}
      <Stream pts={[[312, cy], [bx - 1, cy]]} arrow={0.5} />
      <path d={teardrop(bx, cy, len)} className={SOLID} strokeWidth={LINE} />
      {([-1, 1] as const).map((s) => (
        <circle key={s} cx={tail - 14} cy={cy + s * 4.5} r={3} className="fill-ink" />
      ))}
      <path d={`M${tail - 13},${cy - 9}L${tail - 4},${cy - 40}`} className={AUX} strokeWidth={1.3} />
      <Tx x={tail} y={cy - 44} a="start">
        {l.sep}
      </Tx>
      <path d={`M545,${cy + 9}V${cy + 30}`} className={AUX} strokeWidth={1.3} />
      <Tx x={545} y={cy + 44}>
        {l.wake}
      </Tx>
    </Svg>
  );
}

export const FLUIDB_FIGURES: Record<FluidBFigure, (l: L) => ReactNode> = {
  "fluid-element": FluidElement,
  "element-forces": ElementForces,
  "plate-flows": PlateFlows,
  "potential-flows": PotentialFlows,
  "model-prototype": ModelPrototype,
  "pipe-entrance": PipeEntrance,
  "pipe-profiles": PipeProfiles,
  "pipe-loss": PipeLoss,
  "drag-lift": DragLift,
  "boundary-layer": BoundaryLayer,
  separation: Separation,
};
