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
