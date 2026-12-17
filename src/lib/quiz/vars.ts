// 계산형 문항의 {변수} 자리표시와 숫자 표기. 검증(서버)·문제은행 빌드·브라우저에서 같이 씁니다.

/** {D1}, {answer} 같은 자리표시 */
export const VAR = /\{([A-Za-z_][A-Za-z0-9_]*)\}/g;

/** $$…$$, $…$ 수식을 걷어 낸 본문 */
export const stripMath = (s: string) => s.replace(/\$\$[\s\S]*?\$\$/g, " ").replace(/\$[^$\n]*\$/g, " ");

export const varsIn = (s: string) => [...s.matchAll(VAR)].map((m) => m[1]);

/** 수식 밖의 {변수}만 값으로 바꿉니다(수식 안의 {fg} 같은 TeX 중괄호는 그대로). */
export const fillVars = (html: string, values: Record<string, string>) =>
  html.replace(VAR, (m, k: string) => (k in values ? values[k] : m));

/** 답·중간값 표기: 유효숫자 4자리, 아주 크거나 작으면 지수 표기 */
export function formatNum(n: number): string {
  if (!Number.isFinite(n)) return String(n);
  if (n === 0) return "0";
  const a = Math.abs(n);
  if (a >= 1e6 || a < 1e-3) return n.toExponential(3).replace(/\.?0+e/, "e");
  return String(Number(n.toPrecision(4)));
}

/** 매개변수 값: 간격(step)의 소수 자릿수에 맞춰 표기 */
export function formatParam(v: number, step: number): string {
  const d = (String(step).split(".")[1] ?? "").length;
  return v.toFixed(d);
}

/**
 * 계산형 문항 자리표시 검사: 수식 밖의 {이름}은 모두 쓸 수 있는 변수여야 하고,
 * 쓸 수 있는 변수는 수식 안에 넣지 않습니다(KaTeX가 먼저 그려서 바꿀 수 없음).
 */
export function checkVars(text: string, allowed: Set<string>): string[] {
  const out: string[] = [];
  for (const v of varsIn(stripMath(text))) if (!allowed.has(v)) out.push(`{${v}}는 매개변수나 앞 단계 key가 아닙니다`);
  const outside = new Set(varsIn(stripMath(text)));
  for (const v of varsIn(text)) if (allowed.has(v) && !outside.has(v)) out.push(`{${v}}는 수식($…$) 밖에 써야 값으로 바뀝니다`);
  return [...new Set(out)];
}
