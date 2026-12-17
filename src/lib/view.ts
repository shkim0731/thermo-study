// 콘텐츠 데이터를 화면용(HTML 문자열이 렌더링된) 형태로 바꿉니다. 클라이언트 컴포넌트에는 이 형태만 넘깁니다.
import type { Chapter } from "./content/load";
import type { KeywordKind, KeywordMap, Question } from "./content/schema";
import { md, mdInline, tex } from "./markdown";

export type KeywordView = { id: string; term: string; en: string; kind: KeywordKind; desc: string; eq?: string };

export type QuestionView =
  | { id: string; type: "ox"; q: string; answer: boolean; explain: string }
  | { id: string; type: "mc"; q: string; options: string[]; answer: number; explain: string };

export const keywordView = (k: Chapter["keywords"][number]): KeywordView => ({
  id: k.id,
  term: k.term,
  en: k.en,
  kind: k.kind,
  desc: mdInline(k.desc),
  eq: k.eq ? tex(k.eq) : undefined,
});

/** 학습 페이지 확인문제로 쓸 수 있는 유형만(1단계: ox·mc) */
export function questionView(q: Question): QuestionView | undefined {
  if (q.type === "ox") return { id: q.id, type: "ox", q: mdInline(q.q), answer: q.answer, explain: md(q.explain) };
  if (q.type === "mc")
    return { id: q.id, type: "mc", q: mdInline(q.q), options: q.options.map(mdInline), answer: q.answer, explain: md(q.explain) };
  return undefined;
}

export function chapterView(c: Chapter) {
  return {
    no: c.no,
    slug: c.slug,
    title: c.title,
    en: c.en,
    objectives: c.objectives.map(mdInline),
    lead: mdInline(c.lead),
    summary: c.summary.map(mdInline),
    keywords: c.keywords.map(keywordView),
    map: c.map as KeywordMap | undefined,
    sections: c.sections.map((s) => ({ id: s.id, h: s.h, body: md(s.body) })),
    derivations: c.derivations.map((d) => ({
      id: d.id,
      title: d.title,
      steps: d.steps.map((s) => ({ label: s.label, tex: s.tex ? tex(s.tex, true) : undefined, text: s.text ? mdInline(s.text) : undefined })),
    })),
    examples: c.examples.map((e) => ({ id: e.id, source: e.source, question: md(e.question), solution: md(e.solution), answer: mdInline(e.answer) })),
    questions: c.questions
      .filter((q) => q.inChapter)
      .map(questionView)
      .filter((q): q is QuestionView => !!q),
  };
}
