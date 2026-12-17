"use client";

import { useMemo, useState } from "react";
import { lerp, num, pathD, scale } from "@/lib/plot";
import type { VisualView } from "@/lib/view";
import Axes from "./Axes";

type Props = Extract<VisualView, { kind: "pv-work" }>;
type Pt = [number, number]; // [V, P]

/** 선분을 촘촘한 점으로 (진행 슬라이더가 고르게 움직이도록) */
function densify(pts: Pt[], per = 60): Pt[] {
  const out: Pt[] = [pts[0]];
  for (let i = 1; i < pts.length; i++)
    for (let k = 1; k <= per; k++) out.push([lerp(pts[i - 1][0], pts[i][0], k / per), lerp(pts[i - 1][1], pts[i][1], k / per)]);
  return out;
}

/** 경로의 점 목록과 폴리트로픽 지수 */
function trace(p: Props["paths"][number], [P1, V1]: [number, number], v2: number, p2?: number): { pts: Pt[]; n?: number } {
  if (p.via === "pv") return { pts: densify([[V1, P1], [v2, P1], [v2, p2!]]) };
  if (p.via === "vp") return { pts: densify([[V1, P1], [V1, p2!], [v2, p2!]]) };
  if (p.via === "line") return { pts: densify([[V1, P1], [v2, p2!]], 120) };
  const n = p.n ?? Math.log(P1 / p2!) / Math.log(v2 / V1);
  const pts: Pt[] = [];
  for (let k = 0; k <= 120; k++) {
    const V = lerp(V1, v2, k / 120);
    pts.push([V, P1 * (V1 / V) ** n]);
  }
  return { pts, n };
}

/** ∫P dV (사다리꼴). P kPa × V m³ = kJ */
function work(pts: Pt[], upto = pts.length - 1): number {
  let w = 0;
  for (let i = 1; i <= upto; i++) w += ((pts[i][1] + pts[i - 1][1]) / 2) * (pts[i][0] - pts[i - 1][0]);
  return w;
}

/** P-V 선도의 경계 이동 일: 경로를 고르면 그 아래 넓이(일)와 피스톤 위치가 함께 보입니다. */
export default function PvWork({ start, v2, p2, paths }: Props) {
  const traces = useMemo(() => paths.map((p) => trace(p, start, v2, p2)), [paths, start, v2, p2]);
  const [sel, setSel] = useState(0);
  const [t, setT] = useState(1);

  const W = 520;
  const plotB = 250;
  const all = traces.flatMap((tr) => tr.pts);
  const vMax = Math.max(...all.map((q) => q[0])) * 1.12;
  const pMax = Math.max(...all.map((q) => q[1])) * 1.15;
  const x = scale(0, vMax, 64, W - 16);
  const y = scale(0, pMax, plotB, 14);

  const pts = traces[sel].pts;
  const idx = Math.round(t * (pts.length - 1));
  const cur = pts[idx];
  const done = pts.slice(0, idx + 1);
  const area = done.length > 1 ? `${pathD(done.map(([V, P]) => [x(V), y(P)]))}L${x(cur[0])},${y(0)}L${x(pts[0][0])},${y(0)}Z` : "";
  const wNow = work(pts, idx);

  // 피스톤 띠 (V축에 맞춰 가로로)
  const cy = plotB + 62;
  const ch = 34;

  return (
    <div className="grid gap-3">
      <svg viewBox={`0 0 ${W} ${cy + ch / 2 + 12}`} className="w-full max-w-[620px] justify-self-center" role="img" aria-label="P-V 선도와 경계 이동 일">
        <Axes x={x} y={y} xLabel="체적 V [m³]" yLabel="압력 P [kPa]" />
        {area && <path d={area} className="fill-hot/20" />}
        {traces.map((tr, k) =>
          k === sel ? null : <path key={k} d={pathD(tr.pts.map(([V, P]) => [x(V), y(P)]))} className="fill-none stroke-mute/60" strokeWidth={1.5} strokeDasharray="5 4" />,
        )}
        <path d={pathD(pts.map(([V, P]) => [x(V), y(P)]))} className="fill-none stroke-hot" strokeWidth={2.6} />
        {[pts[0], pts[pts.length - 1]].map(([V, P], k) => (
          <g key={k}>
            <line x1={x(V)} x2={x(V)} y1={y(P)} y2={y(0)} className="stroke-mute" strokeDasharray="3 3" />
            <circle cx={x(V)} cy={y(P)} r={4.5} className="fill-page stroke-ink" strokeWidth={1.5} />
            <text x={x(V) + (k ? 7 : -7)} y={y(P) - 7} textAnchor={k ? "start" : "end"} className="fill-ink text-[12px] font-bold">
              {k + 1}
            </text>
          </g>
        ))}
        <circle cx={x(cur[0])} cy={y(cur[1])} r={6} className="fill-hot stroke-page" strokeWidth={2} />
        {/* 실린더: 왼쪽이 닫힌 끝, 피스톤 면이 현재 V */}
        <rect x={x(0)} y={cy - ch / 2} width={x(vMax) - x(0)} height={ch} className="fill-none stroke-ink" strokeWidth={2} />
        <rect x={x(0) + 1} y={cy - ch / 2 + 1} width={x(cur[0]) - x(0) - 1} height={ch - 2} className="fill-cool/20" />
        <rect x={x(cur[0])} y={cy - ch / 2 + 1} width={9} height={ch - 2} className="fill-mute" />
        <rect x={x(cur[0]) + 9} y={cy - 3} width={Math.max(0, x(vMax) + 10 - x(cur[0]) - 9)} height={6} className="fill-mute/70" />
        <text x={(x(0) + x(cur[0])) / 2} y={cy + 4} textAnchor="middle" className="fill-ink text-[11px]">
          기체
        </text>
      </svg>

      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="과정 경로">
        {traces.map((tr, k) => (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={k === sel}
            onClick={() => setSel(k)}
            className="rounded-lg border border-line px-3 py-1.5 text-left text-sm aria-checked:border-hot aria-checked:bg-hot/10"
          >
            <b>{paths[k].label}</b>
            <span className="ml-1.5 text-mute">
              {paths[k].n === undefined && tr.n !== undefined && `n = ${num(tr.n, 3)} · `}W = {num(work(tr.pts), 4)} kJ
            </span>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input type="range" min={0} max={1000} value={Math.round(t * 1000)} onChange={(e) => setT(+e.target.value / 1000)} aria-label="과정 진행" className="min-w-[160px] flex-1 accent-hot" />
        <span className="text-[15px]">
          P = <b>{num(cur[1])}</b> kPa · V = <b>{num(cur[0])}</b> m³ · 지금까지 W = <b>{num(wNow, 4)}</b> kJ
        </span>
      </div>
    </div>
  );
}
