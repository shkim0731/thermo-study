import type { ReactNode } from "react";

/** 글자 폭 어림값(em). 점을 글자 가운데 위에 올리는 데만 씁니다. */
const WIDTH: Record<string, number> = { m: 0.9, Q: 0.74, W: 0.98, V: 0.66, E: 0.6 };

/**
 * SVG 글자 안의 간단한 수식 표기.
 * - `_x`, `_{xy}` → 아래첨자
 * - `ṁ`, `Q̇`(글자 + 결합 점) → 글자 위에 점
 * SVG에는 KaTeX를 넣을 수 없어서 tspan 위치 이동으로 그립니다.
 */
export function rich(s: string, size: number): ReactNode[] {
  // 한글은 그대로 두고(NFD는 자모로 쪼갬) 나머지만 분해해 결합 점을 찾습니다
  const cs = Array.from(s.replace(/[^\uAC00-\uD7A3]+/g, (m) => m.normalize("NFD")));
  const out: ReactNode[] = [];
  let buf = "";
  let dx = 0;
  let dy = 0;
  const push = (t: string, extra: { dx?: number; dy?: number; fontSize?: number } = {}) => {
    const x = dx + (extra.dx ?? 0);
    const y = dy + (extra.dy ?? 0);
    out.push(
      <tspan key={out.length} dx={x || undefined} dy={y || undefined} style={extra.fontSize ? { fontSize: extra.fontSize } : undefined}>
        {t}
      </tspan>,
    );
    dx = 0;
    dy = 0;
  };
  const flush = () => {
    if (buf) push(buf);
    buf = "";
  };
  for (let k = 0; k < cs.length; k++) {
    const c = cs[k];
    if (cs[k + 1] === "\u0307") {
      flush();
      const w = (WIDTH[c] ?? 0.62) * size;
      const d = 0.3 * size;
      const rise = (c === c.toUpperCase() ? 0.82 : 0.6) * size;
      push(c);
      push(".", { dx: -(w + d) / 2, dy: -rise });
      dx = (w - d) / 2;
      dy = rise;
      k++;
    } else if (c === "_" && cs[k + 1] && /[A-Za-z0-9∞{]/.test(cs[k + 1])) {
      flush();
      let sub = "";
      if (cs[k + 1] === "{") {
        k += 2;
        while (k < cs.length && cs[k] !== "}") sub += cs[k++];
      } else {
        while (cs[k + 1] && /[A-Za-z0-9∞]/.test(cs[k + 1])) sub += cs[++k];
      }
      push(sub, { dy: 0.28 * size, fontSize: 0.76 * size });
      dy = -0.28 * size;
    } else buf += c;
  }
  flush();
  return out;
}

/** HTML 글자용: `_x`, `_{xy}` → 아래첨자 */
export function sub(s: string): ReactNode[] {
  return s.split(/(_\{[^}]*\}|_[A-Za-z0-9∞]+)/).map((t, i) =>
    i % 2 ? <sub key={i}>{t.replace(/^_\{?|\}$/g, "")}</sub> : t,
  );
}
