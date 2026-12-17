// 시각화용 작은 좌표·눈금 도구 (브라우저에서 씀). 물리 값은 콘텐츠 YAML에서 받습니다.

export type Scale = {
  (x: number): number;
  d: [number, number];
  r: [number, number];
  log: boolean;
};

/** 값 영역 d → 화면 영역 r. log면 상용로그 눈금 */
export function scale(d0: number, d1: number, r0: number, r1: number, log = false): Scale {
  const f = log ? Math.log10 : (x: number) => x;
  const a = f(d0);
  const b = f(d1);
  const s = ((x: number) => r0 + ((f(x) - a) / (b - a)) * (r1 - r0)) as Scale;
  s.d = [d0, d1];
  s.r = [r0, r1];
  s.log = log;
  return s;
}

/** 화면 좌표 → 값 */
export function invert(s: Scale, px: number): number {
  const f = s.log ? Math.log10 : (x: number) => x;
  const a = f(s.d[0]);
  const b = f(s.d[1]);
  const t = (px - s.r[0]) / (s.r[1] - s.r[0]);
  const y = a + t * (b - a);
  return s.log ? 10 ** y : y;
}

/** 눈금 값: 로그면 10의 거듭제곱, 아니면 1·2·5 간격 */
export function ticks(s: Scale, count = 5): number[] {
  const [d0, d1] = s.d[0] < s.d[1] ? s.d : [s.d[1], s.d[0]];
  if (s.log) {
    const out: number[] = [];
    for (let k = Math.ceil(Math.log10(d0) - 1e-9); k <= Math.floor(Math.log10(d1) + 1e-9); k++) out.push(10 ** k);
    return out;
  }
  const raw = (d1 - d0) / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const e = raw / mag;
  const step = mag * (e >= 7.5 ? 10 : e >= 3.5 ? 5 : e >= 1.5 ? 2 : 1);
  const out: number[] = [];
  for (let x = Math.ceil(d0 / step) * step; x <= d1 + step * 1e-6; x += step) out.push(Number(x.toPrecision(12)));
  return out;
}

const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
/** 눈금 글자: 아주 크거나 작은 로그 눈금은 10ⁿ 꼴 */
export function tickLabel(x: number, log: boolean): string {
  if (log && (x >= 1e4 || x < 1e-2)) {
    const k = Math.round(Math.log10(x));
    return "10" + (k < 0 ? "⁻" : "") + String(Math.abs(k)).split("").map((d) => SUP[+d]).join("");
  }
  return String(Number(x.toPrecision(6)));
}

/** 읽기 값: 유효숫자 sig자리 */
export function num(x: number, sig = 4): string {
  if (x === 0) return "0";
  const a = Math.abs(x);
  if (a >= 1e5 || a < 1e-4) return x.toExponential(sig - 1);
  return String(Number(x.toPrecision(sig)));
}

/** xs 오름차순 표에서 선형 보간. logY면 ln y를 보간(포화압력·증기 비체적처럼 지수적으로 변하는 값) */
export function interp(xs: number[], ys: number[], x: number, logY = false): number {
  const n = xs.length;
  let i = 0;
  if (x <= xs[0]) i = 0;
  else if (x >= xs[n - 1]) i = n - 2;
  else while (i < n - 2 && xs[i + 1] < x) i++;
  const t = (x - xs[i]) / (xs[i + 1] - xs[i]);
  if (logY) return Math.exp(Math.log(ys[i]) + t * (Math.log(ys[i + 1]) - Math.log(ys[i])));
  return ys[i] + t * (ys[i + 1] - ys[i]);
}

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

/** 점 목록 → SVG path d */
export const pathD = (pts: [number, number][]) => pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join("");
