import type { ReactNode } from "react";
import { rich } from "./rich";

/**
 * 그림 공통 부품. 모든 도식·선도가 같은 규칙을 쓰도록 여기서만 정합니다.
 * - 열 Q = 주황(heat), 일 W = 보라(work), 유체(질량) 흐름 = 파랑(mass)
 * - 계·장치 상자 = BOX(선 굵기 LINE). 검사면은 점선 DASH.cv, 밀폐계는 실선
 * - 고온 쪽 = HOT_SIDE, 저온 쪽 = COLD_SIDE
 * - 선도: 과정선 = hot, 포화선·임계점 = k-equation, 기준선·보조선 = mute 점선 DASH.aux
 * - 상태점 = StateDot(번호 붙은 점), 현재 상태 = CurDot(hot)
 * - 글자: 본문 12, 제목·강조 13 bold, 보조 11 mute
 * 훅을 쓰지 않으므로 서버·클라이언트 컴포넌트 어디서나 불러 쓸 수 있습니다.
 */
export type Tone = "heat" | "work" | "mass" | "ink" | "mute" | "bad";

/** [선 색, 채움 색] */
export const TONE: Record<Tone, [string, string]> = {
  heat: ["stroke-hot", "fill-hot"],
  work: ["stroke-k-equation", "fill-k-equation"],
  mass: ["stroke-cool", "fill-cool"],
  ink: ["stroke-ink", "fill-ink"],
  mute: ["stroke-mute", "fill-mute"],
  bad: ["stroke-bad", "fill-bad"],
};

/** 계·장치 상자 */
export const BOX = "fill-cool/15 stroke-ink";
/** 고온 쪽(열원)·저온 쪽(저열원) */
export const HOT_SIDE = "fill-hot/25 stroke-ink";
export const COLD_SIDE = "fill-cool/25 stroke-ink";
/** 상자·장치 외곽선 굵기 */
export const LINE = 2;
/** 화살표 굵기: 주 흐름(에너지·질량 출입) / 보통 */
export const ARROW = { main: 3.4, normal: 2.6 } as const;
/** 점선: 검사면 / 기준선·보조선 */
export const DASH = { cv: "7 5", aux: "4 3" } as const;
/** 글자 크기: 본문 / 제목·강조(bold) / 보조(mute) */
export const FONT = { body: 12, title: 13, note: 11 } as const;

/** 화살표(머리는 직접 그려 색을 맞춥니다) */
export function Arr({ x1, y1, x2, y2, tone = "ink", w = ARROW.normal, dash }: { x1: number; y1: number; x2: number; y2: number; tone?: Tone; w?: number; dash?: string }) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h = 9;
  const bx = x2 - h * Math.cos(a);
  const by = y2 - h * Math.sin(a);
  const nx = 4.5 * Math.sin(a);
  const ny = -4.5 * Math.cos(a);
  return (
    <g>
      <line x1={x1} y1={y1} x2={bx} y2={by} className={TONE[tone][0]} strokeWidth={w} strokeDasharray={dash} />
      <path d={`M${x2},${y2}L${bx + nx},${by + ny}L${bx - nx},${by - ny}Z`} className={TONE[tone][1]} />
    </g>
  );
}

/** 그림 속 글자(`_x` 아래첨자, 글자 위 점 지원) */
export function Tx({ x, y, children, a = "middle", tone = "ink", bold, size = FONT.body }: { x: number; y: number; children: string; a?: "start" | "middle" | "end"; tone?: Tone; bold?: boolean; size?: number }) {
  return (
    <text x={x} y={y} textAnchor={a} className={TONE[tone][1]} style={{ fontSize: size, fontWeight: bold ? 700 : 400 }}>
      {rich(children, size)}
    </text>
  );
}

/** 도식 틀 */
export function Svg({ w, h, label, children }: { w: number; h: number; label: string; children: ReactNode }) {
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full justify-self-center" style={{ maxWidth: w * 1.25, minWidth: Math.min(w, 520) * 0.82 }} role="img" aria-label={label}>
      {children}
    </svg>
  );
}

/** 열원(고온)·저열원(저온) 상자 */
export function Reservoir({ x, y, w, h, side, children }: { x: number; y: number; w: number; h: number; side: "hot" | "cold"; children?: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={4} className={side === "hot" ? HOT_SIDE : COLD_SIDE} strokeWidth={LINE} />
      {children && (
        <Tx x={x + w / 2} y={y + h / 2 + 5} bold>
          {children}
        </Tx>
      )}
    </g>
  );
}

/** 선도·계통도 위의 상태점: 점 + 번호 */
export function StateDot({ x, y, n, dx = 0, dy = -9, a = "middle" }: { x: number; y: number; n?: string; dx?: number; dy?: number; a?: "start" | "middle" | "end" }) {
  return (
    <g>
      <circle cx={x} cy={y} r={5} className="fill-ink stroke-page" strokeWidth={1.5} />
      {n !== undefined && (
        <Tx x={x + dx} y={y + dy} a={a} bold size={FONT.title}>
          {n}
        </Tx>
      )}
    </g>
  );
}

/** 현재 상태(움직이는 점) */
export function CurDot({ x, y }: { x: number; y: number }) {
  return <circle cx={x} cy={y} r={6.5} className="fill-hot stroke-page" strokeWidth={2} />;
}

// ── 유체역학 도식 부품 ─────────────────────────────────
/** 액체가 찬 영역의 채움 */
export const LIQUID = "fill-cool/15";

/** 고체 벽: 굵은 실선 + 바깥쪽 빗금. side는 빗금이 놓이는 쪽(유체의 반대쪽) */
export function Wall({ x1, y1, x2, y2, side = 1, n }: { x1: number; y1: number; x2: number; y2: number; side?: 1 | -1; n?: number }) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const tx = (x2 - x1) / len;
  const ty = (y2 - y1) / len;
  // 법선(오른손 방향) × side 쪽으로 빗금
  const nx = -ty * side;
  const ny = tx * side;
  const count = n ?? Math.max(2, Math.round(len / 12));
  const ticks = Array.from({ length: count }, (_, k) => {
    const s = ((k + 0.7) / count) * len;
    const px = x1 + tx * s;
    const py = y1 + ty * s;
    return `M${px},${py}l${(nx - tx * 0.7) * 7},${(ny - ty * 0.7) * 7}`;
  }).join("");
  return (
    <g>
      <path d={ticks} className="fill-none stroke-mute" strokeWidth={1.3} />
      <line x1={x1} y1={y1} x2={x2} y2={y2} className="stroke-ink" strokeWidth={2.4} strokeLinecap="round" />
    </g>
  );
}

/** 유선: 점들을 부드럽게 잇는 파란 선. arrow를 주면 그 위치(0~1)에 방향 화살촉을 답니다 */
export function Stream({ pts, arrow, dash, w = 1.8 }: { pts: [number, number][]; arrow?: number; dash?: string; w?: number }) {
  // Catmull-Rom → 3차 베지어
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let k = 0; k < pts.length - 1; k++) {
    const p0 = pts[Math.max(0, k - 1)];
    const p1 = pts[k];
    const p2 = pts[k + 1];
    const p3 = pts[Math.min(pts.length - 1, k + 2)];
    d += `C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`;
  }
  let head = null;
  if (arrow !== undefined && pts.length > 1) {
    const f = Math.min(0.999, Math.max(0, arrow)) * (pts.length - 1);
    const k = Math.floor(f);
    const [ax, ay] = pts[k];
    const [bx, by] = pts[k + 1];
    const t = f - k;
    const x = ax + (bx - ax) * t;
    const y = ay + (by - ay) * t;
    const a = Math.atan2(by - ay, bx - ax);
    const c = Math.cos(a);
    const s = Math.sin(a);
    head = <path d={`M${x + 5 * c},${y + 5 * s}L${x - 4 * c + 4 * s},${y - 4 * s - 4 * c}L${x - 4 * c - 4 * s},${y - 4 * s + 4 * c}Z`} className="fill-cool" />;
  }
  return (
    <g>
      <path d={d} className="fill-none stroke-cool" strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" />
      {head}
    </g>
  );
}

/**
 * 속도 분포: 기준선(x0, y0)~(x0, y1)에서 오른쪽으로 뻗는 파란 화살표 묶음과 그 끝을 잇는 윤곽선.
 * u(t)는 t = 0(y0)~1(y1)에서의 화살표 길이(px).
 */
export function Profile({ x0, y0, y1, u, n = 6 }: { x0: number; y0: number; y1: number; u: (t: number) => number; n?: number }) {
  const ts = Array.from({ length: n + 1 }, (_, k) => k / n);
  const fine = Array.from({ length: 25 }, (_, k) => k / 24);
  return (
    <g>
      <line x1={x0} y1={y0} x2={x0} y2={y1} className="stroke-mute" strokeWidth={1.3} strokeDasharray={DASH.aux} />
      <path d={"M" + fine.map((t) => `${x0 + u(t)},${y0 + (y1 - y0) * t}`).join("L")} className="fill-none stroke-cool" strokeWidth={LINE} />
      {ts.map((t) => (u(t) > 12 ? <Arr key={t} x1={x0} y1={y0 + (y1 - y0) * t} x2={x0 + u(t)} y2={y0 + (y1 - y0) * t} tone="mass" w={1.8} /> : null))}
    </g>
  );
}

/** 자유표면 표시(▽와 물결선) */
export function FreeSurface({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <path d={`M${x - 7},${y - 11}h14l-7,10z`} className="fill-none stroke-ink" strokeWidth={1.4} />
      <path d={`M${x - 7},${y + 4}h14M${x - 4},${y + 8}h8`} className="stroke-ink" strokeWidth={1.2} />
    </g>
  );
}
