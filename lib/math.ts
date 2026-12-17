import katex from "katex";
import type { Chapter } from "@/content/types";

// \[ ... \] (블록 수식) 또는 \( ... \) (인라인 수식)
const MATH = /\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)/g;

/** 문자열 안의 KaTeX 구간을 HTML로 바꿉니다. 나머지 HTML은 그대로 둡니다. */
export function renderMath(s: string): string {
  return s.replace(MATH, (_, display?: string, inline?: string) =>
    katex.renderToString(display ?? inline ?? "", {
      displayMode: display !== undefined,
      throwOnError: false,
    }),
  );
}

/** 챕터의 모든 본문 문자열을 수식 렌더링된 HTML로 바꾼 복사본을 돌려줍니다. */
export function renderChapter(c: Chapter): Chapter {
  return {
    ...c,
    lead: renderMath(c.lead),
    summary: c.summary.map(renderMath),
    keywords: c.keywords.map((k) => ({ ...k, desc: renderMath(k.desc) })),
    sections: c.sections.map((s) => ({ ...s, body: renderMath(s.body) })),
    questions: c.questions.map((q) =>
      q.type === "mc"
        ? { ...q, q: renderMath(q.q), options: q.options.map(renderMath), explain: renderMath(q.explain) }
        : { ...q, q: renderMath(q.q), explain: renderMath(q.explain) },
    ),
  };
}
