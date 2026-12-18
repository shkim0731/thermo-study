"use client";

import { useState } from "react";
import { clamp, invert, num, pathD, scale } from "@/lib/plot";
import type { VisualView } from "@/lib/view";
import Axes from "./Axes";
import { sub } from "./rich";

type Props = Extract<VisualView, { kind: "plot" }>;

const TONES = [
  { stroke: "stroke-hot", fill: "fill-hot", text: "text-hot" },
  { stroke: "stroke-cool", fill: "fill-cool", text: "text-cool" },
  { stroke: "stroke-k-equation", fill: "fill-k-equation", text: "text-k-equation" },
  { stroke: "stroke-k-application", fill: "fill-k-application", text: "text-k-application" },
];

/** 함수 그래프: 슬라이더로 조건을 바꾸고, 그래프 위를 짚어 값을 읽습니다. 값은 서버에서 계산해 둔 것입니다. */
export default function Plot({ x: xa, y: ya, param, curves, readouts, xs, steps, frames, yRange, start }: Props) {
  const [k, setK] = useState(start);
  const [at, setAt] = useState<number | null>(null);
  const W = 520;
  const H = 300;
  const x = scale(xa.min, xa.max, 62, W - 14, xa.log);
  const y = scale(yRange[0], yRange[1], H - 44, 12, ya.log);
  const fr = frames[k];
  const inside = (v: number) => v >= Math.min(...yRange) && v <= Math.max(...yRange);

  const pick = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    const xv = invert(x, clamp(px, x.r[0], x.r[1]));
    let best = 0;
    xs.forEach((v, i) => {
      if (Math.abs(v - xv) < Math.abs(xs[best] - xv)) best = i;
    });
    setAt(best);
  };

  return (
    <div className="grid gap-2.5">
      <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-sm">
        {curves.map((c, i) => (
          <li key={i} className="flex items-center gap-1.5">
            <svg viewBox="0 0 22 8" className="w-[22px]" aria-hidden="true">
              <line x1={1} x2={21} y1={4} y2={4} className={TONES[i].stroke} strokeWidth={3} strokeDasharray={c.dash ? "5 3" : undefined} />
            </svg>
            <span>{sub(c.label)}</span>
            {at !== null && fr.ys[i][at] !== null && <b className={TONES[i].text}>{num(fr.ys[i][at]!, 4)}</b>}
          </li>
        ))}
        {at !== null && (
          <li className="text-mute">
            {sub(xa.label)} = {num(xs[at], 4)}
          </li>
        )}
      </ul>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full max-w-[640px] touch-none justify-self-center"
        role="img"
        aria-label={`${ya.label} – ${xa.label}`}
        onPointerMove={pick}
        onPointerDown={pick}
        onPointerLeave={() => setAt(null)}
      >
        <Axes x={x} y={y} xLabel={xa.label} yLabel={ya.label} />
        {fr.ys.map((ys, i) => {
          // 값이 없거나 틀 밖인 곳에서 선을 끊습니다
          const runs: [number, number][][] = [[]];
          ys.forEach((v, j) => {
            if (v === null || !inside(v) || (ya.log && v <= 0)) runs.push([]);
            else runs[runs.length - 1].push([x(xs[j]), y(v)]);
          });
          return runs
            .filter((r) => r.length > 1)
            .map((r, j) => <path key={`${i}-${j}`} d={pathD(r)} className={`fill-none ${TONES[i].stroke}`} strokeWidth={2.6} strokeDasharray={curves[i].dash ? "6 4" : undefined} />);
        })}
        {at !== null && (
          <g>
            <line x1={x(xs[at])} x2={x(xs[at])} y1={y.r[0]} y2={y.r[1]} className="stroke-mute" strokeDasharray="3 3" />
            {fr.ys.map((ys, i) => {
              const v = ys[at];
              return v !== null && inside(v) ? <circle key={i} cx={x(xs[at])} cy={y(v)} r={4.5} className={`${TONES[i].fill} stroke-page`} strokeWidth={1.5} /> : null;
            })}
          </g>
        )}
      </svg>
      {param && (
        <label className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px]">
          <span className="font-medium">
            {sub(param.label)} = <b className="text-hot">{num(steps[k], 4)}</b> {param.unit}
          </span>
          <input type="range" min={0} max={steps.length - 1} step={1} value={k} onChange={(e) => setK(+e.target.value)} className="min-w-[160px] flex-1 accent-hot" aria-label={param.label} />
        </label>
      )}
      {readouts.length > 0 && (
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0 text-[15px]">
          {readouts.map((r, i) => (
            <li key={i} className="rounded-lg bg-soft px-3 py-1.5">
              {sub(r.label)} = <b>{fr.reads[i] === null ? "–" : num(fr.reads[i]!, 4)}</b> {r.unit}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
