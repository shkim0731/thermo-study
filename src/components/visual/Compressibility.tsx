"use client";

import { useMemo, useState } from "react";
import { clamp, interp, num, pathD, scale } from "@/lib/plot";
import type { VisualView } from "@/lib/view";
import Axes from "./Axes";
import { CurDot, DASH } from "./kit";

type Props = Extract<VisualView, { kind: "compressibility" }>;
type Pt = [number, number]; // [Pr, Z]

/**
 * 판데르발스 식(환산형) Pr = 8Tr/(3vr − 1) − 3/vr², Z = 3·Pr·vr / (8·Tr).
 * vr을 크게(기체 쪽)에서 작게 줄여 가며 Pr ≤ prMax까지의 곡선을 얻습니다. Tr ≥ 1이면 Pr이 단조 증가합니다.
 */
function vdw(tr: number, prMax: number): Pt[] {
  const pts: Pt[] = [[0, 1]];
  for (let k = 0; k <= 600; k++) {
    const vr = 400 * Math.pow(0.34 / 400, k / 600); // 400 → 0.34 (로그 간격)
    const pr = (8 * tr) / (3 * vr - 1) - 3 / (vr * vr);
    if (pr <= 0) continue;
    if (pr > prMax) {
      // 경계에서 끊기 위해 마지막 점까지 선형 보간
      const [p0, z0] = pts[pts.length - 1];
      const z = (3 * pr * vr) / (8 * tr);
      const t = (prMax - p0) / (pr - p0);
      pts.push([prMax, z0 + (z - z0) * t]);
      break;
    }
    pts.push([pr, (3 * pr * vr) / (8 * tr)]);
  }
  return pts;
}

/** 압축성 인자 선도: Tr을 고르고 Pr을 바꿔 가며 Z를 읽습니다. */
export default function Compressibility({ tr, prMax, sat }: Props) {
  const curves = useMemo(() => tr.map((t) => vdw(t, prMax)), [tr, prMax]);
  const [sel, setSel] = useState(0);
  const [pr, setPr] = useState(Math.min(1, prMax));
  const [showSat, setShowSat] = useState(true);

  const W = 520;
  const H = 300;
  const zAll = curves.flat().map((p) => p[1]);
  const zMax = Math.max(1.2, ...zAll) * 1.05;
  const x = scale(0, prMax, 60, W - 58);
  const y = scale(0, zMax, H - 44, 14);

  const cur = curves[sel];
  const z = interp(
    cur.map((p) => p[0]),
    cur.map((p) => p[1]),
    clamp(pr, 0, prMax),
  );
  // 곡선 끝 이름표: 겹치지 않게 세로로 벌립니다(위에서부터 최소 12px 간격)
  const ends = curves.map((c, k) => ({ k, y: y(c[c.length - 1][1]) - 4 })).sort((a, b) => a.y - b.y);
  for (let i = 1; i < ends.length; i++) ends[i].y = Math.max(ends[i].y, ends[i - 1].y + 12);
  const labelY = Object.fromEntries(ends.map((e) => [e.k, e.y]));
  const satPts = sat?.pts.filter(([p]) => p <= prMax) ?? [];
  const tone = Math.abs(z - 1) < 0.02 ? "이상기체와 거의 같음" : z < 1 ? "분자 인력이 우세 → 이상기체보다 비체적이 작음" : "분자 크기(반발)가 우세 → 이상기체보다 비체적이 큼";

  return (
    <div className="grid gap-3">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-[620px] justify-self-center" role="img" aria-label="압축성 인자 Z와 환산 압력 Pr 선도">
        <Axes x={x} y={y} xLabel="환산 압력 Pr = P / Pc" yLabel="압축성 인자 Z = Pv / RT" />
        {/* 이상기체 Z = 1 */}
        <line x1={x(0)} x2={x(prMax)} y1={y(1)} y2={y(1)} className="stroke-mute" strokeWidth={1.5} strokeDasharray={DASH.aux} />
        <text x={x(prMax) - 4} y={y(1) + 14} textAnchor="end" className="fill-mute text-[11px] font-medium">
          이상기체 Z = 1
        </text>
        {curves.map((c, k) => (
          <g key={k}>
            <path
              d={pathD(c.map(([p, zz]) => [x(p), y(zz)]))}
              className={k === sel ? "fill-none stroke-hot" : "fill-none stroke-mute/60"}
              strokeWidth={k === sel ? 2.6 : 1.4}
            />
            <text x={x(c[c.length - 1][0]) + 3} y={labelY[k]} textAnchor="start" className={k === sel ? "fill-hot text-[11px] font-bold" : "fill-mute text-[11px]"}>
              Tr = {tr[k]}
            </text>
          </g>
        ))}
        {showSat &&
          satPts.map(([p, zz], k) => <circle key={k} cx={x(p)} cy={y(zz)} r={3} className="fill-k-equation stroke-page" strokeWidth={0.8} />)}
        {/* 현재 점 */}
        <line x1={x(pr)} x2={x(pr)} y1={y(0)} y2={y(z)} className="stroke-mute" strokeDasharray={DASH.aux} />
        <CurDot x={x(pr)} y={y(z)} />
      </svg>

      <div className="flex flex-wrap items-center gap-1.5" role="radiogroup" aria-label="환산 온도">
        <span className="mr-1 text-sm text-mute">환산 온도</span>
        {tr.map((t, k) => (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={k === sel}
            onClick={() => setSel(k)}
            className="rounded-lg border border-line px-3 py-1.5 text-sm aria-checked:border-hot aria-checked:bg-hot/10"
          >
            Tr = {t}
          </button>
        ))}
        {sat && (
          <label className="ml-auto flex items-center gap-1.5 text-sm">
            <input type="checkbox" checked={showSat} onChange={(e) => setShowSat(e.target.checked)} className="accent-k-equation" />
            <span className="inline-block size-2.5 rounded-full bg-k-equation" aria-hidden="true" />
            <span dangerouslySetInnerHTML={{ __html: sat.label }} />
          </label>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input type="range" min={0} max={1000} value={Math.round((pr / prMax) * 1000)} onChange={(e) => setPr((+e.target.value / 1000) * prMax)} aria-label="환산 압력" className="min-w-[160px] flex-1 accent-hot" />
        <span className="text-[15px]">
          Pr = <b>{num(pr, 3)}</b> · Z = <b>{num(z, 3)}</b>
        </span>
      </div>
      <p className="m-0 rounded-lg bg-soft px-3 py-2 text-[15px]">
        실제 비체적 = <b>{num(z, 3)}</b> × 이상기체 비체적 — {tone}
      </p>
    </div>
  );
}
