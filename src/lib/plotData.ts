// plot 시각화의 곡선 값을 서버에서 미리 계산합니다(브라우저에 mathjs를 싣지 않기 위해).
import { compile } from "mathjs";
import type { Visual } from "./content/schema";

type PlotVisual = Extract<Visual, { kind: "plot" }>;

/** 가로축 표본 수 */
const N = 60;

/** 슬라이더가 가질 수 있는 값 목록 */
export function paramSteps(p: NonNullable<PlotVisual["param"]>): number[] {
  const n = Math.round((p.max - p.min) / p.step);
  return Array.from({ length: n + 1 }, (_, i) => Number((p.min + i * p.step).toPrecision(10)));
}

const fin = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Number(v.toPrecision(6)) : null);

/** 곡선·읽기 값: frames[슬라이더 단계] = { ys[곡선][표본], reads[읽기 값] } */
export function plotData(v: PlotVisual) {
  const f = v.x.log ? Math.log10 : (t: number) => t;
  const g = v.x.log ? (t: number) => 10 ** t : (t: number) => t;
  const xs = Array.from({ length: N + 1 }, (_, i) => Number(g(f(v.x.min) + ((f(v.x.max) - f(v.x.min)) * i) / N).toPrecision(8)));
  const curves = v.curves.map((c) => compile(c.expr));
  const reads = v.readouts.map((r) => compile(r.expr));
  const steps = v.param ? paramSteps(v.param) : [0];
  const frames = steps.map((s) => {
    const scope: Record<string, number> = { ...v.consts };
    if (v.param) scope[v.param.name] = s;
    return {
      ys: curves.map((c) => xs.map((x) => {
        try {
          return fin(c.evaluate({ ...scope, x }));
        } catch {
          return null;
        }
      })),
      reads: reads.map((r) => {
        try {
          return fin(r.evaluate({ ...scope }));
        } catch {
          return null;
        }
      }),
    };
  });
  const all = frames.flatMap((fr) => fr.ys.flat()).filter((y): y is number => y !== null);
  const lo = v.y.min ?? Math.min(...all);
  const hi = v.y.max ?? Math.max(...all);
  const pad = v.y.log ? 0 : (hi - lo) * 0.06;
  return {
    xs,
    steps,
    frames,
    yRange: [v.y.min ?? lo - pad, v.y.max ?? hi + pad] as [number, number],
    start: v.param ? Math.max(0, steps.findIndex((s) => s >= v.param!.value - 1e-9)) : 0,
  };
}
