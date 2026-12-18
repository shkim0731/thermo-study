// 콘텐츠 데이터를 화면용(HTML 문자열이 렌더링된) 형태로 바꿉니다. 클라이언트 컴포넌트에는 이 형태만 넘깁니다.
import type { Chapter, Module } from "./content/load";
import type { DataTable, Keyword, KeywordKind, KeywordMap, Question, Visual } from "./content/schema";
import { md, mdInline, tex } from "./markdown";
import { plotData } from "./plotData";

export type LinkView = { href: string; label: string };

export type KeywordView = {
  id: string;
  term: string;
  en: string;
  kind: KeywordKind;
  /** 요점(개괄식), 줄마다 HTML */
  desc: string[];
  /** 과목 흐름에서의 역할(HTML) */
  role?: string;
  eq?: string;
  /** 응용 노드 도식 URL */
  image?: string;
  /** 키워드가 나온 챕터 (모듈 맵·용어집에서 표시) */
  chapter: LinkView & { no: number };
  /** 관련 섹션: concepts.md의 ## 제목 */
  sections: LinkView[];
  /** 관련 문제: 학습 페이지에 실린 확인문제 중 이 키워드 태그가 붙은 것 */
  questions: LinkView[];
};

export type QuestionView =
  | { id: string; type: "ox"; q: string; answer: boolean; explain: string }
  | { id: string; type: "mc"; q: string; options: string[]; answer: number; explain: string };

/** 학습 페이지 확인문제로 쓸 수 있는 유형만(ox·mc). blank·calc·derive는 테스트에서 냅니다. */
const checkable = (q: Question) => q.inChapter && (q.type === "ox" || q.type === "mc");

/** 문항 카드의 HTML id. 키워드 패널의 '관련 문제' 링크가 이 id로 이동합니다. */
export const questionAnchor = (id: string) => `q-${id}`;

/** Markdown 기호를 걷어 낸 본문(용어 찾기용) */
const plain = (s: string) => s.replace(/\$\$?[^$]*\$\$?/g, " ").replace(/[*_`#>|]/g, "");

/**
 * 관련 섹션: 작성자가 sections를 적었으면 그대로, 없으면 제목에 용어가 들어간 섹션,
 * 그것도 없으면 본문에 용어가 들어간 섹션(두 글자 이상 용어만, 최대 3개)을 연결합니다.
 */
function relatedSections(k: Keyword, c: Chapter) {
  if (k.sections?.length) return c.sections.filter((s) => k.sections!.includes(s.h));
  const inTitle = c.sections.filter((s) => s.h.includes(k.term));
  if (inTitle.length) return inTitle;
  if (k.term.length < 2) return [];
  return c.sections.filter((s) => plain(s.body).includes(k.term)).slice(0, 3);
}

export function keywordView(m: Module, c: Chapter, k: Keyword): KeywordView {
  const base = `/${m.id}/${c.slug}`;
  const shown = c.questions.filter(checkable);
  return {
    id: k.id,
    term: k.term,
    en: k.en,
    kind: k.kind,
    desc: k.desc.map(mdInline),
    role: k.role ? mdInline(k.role) : undefined,
    eq: k.eq ? tex(k.eq) : undefined,
    image: k.image ? `/img/${m.id}/${c.slug}/${k.image}` : undefined,
    chapter: { no: c.no, href: base, label: `${c.no}장 ${c.title}` },
    sections: relatedSections(k, c).map((s) => ({ href: `${base}/${s.id}`, label: s.h })),
    questions: shown.flatMap((q, i) => (q.keywords.includes(k.id) ? [{ href: `${base}/quiz#${questionAnchor(q.id)}`, label: `Q${i + 1}` }] : [])),
  };
}

/** 맵 화면용: 상자에 적는 한 줄(note)을 HTML로 바꿉니다 */
export const mapView = (map: KeywordMap) => ({
  nodes: map.nodes.map((n) => ({ k: n.k, row: n.row, col: n.col, note: n.note ? mdInline(n.note) : undefined })),
  edges: map.edges,
});
export type MapView = ReturnType<typeof mapView>;

/** 모듈의 모든 키워드 화면용 (모듈 맵·용어집) */
export const moduleKeywordViews = (m: Module) => m.chapterData.flatMap((c) => c.keywords.map((k) => keywordView(m, c, k)));

export function questionView(q: Question): QuestionView | undefined {
  if (q.type === "ox") return { id: q.id, type: "ox", q: mdInline(q.q), answer: q.answer, explain: md(q.explain) };
  if (q.type === "mc")
    return { id: q.id, type: "mc", q: mdInline(q.q), options: q.options.map(mdInline), answer: q.answer, explain: md(q.explain) };
  return undefined;
}

export function chapterView(m: Module, c: Chapter) {
  return {
    no: c.no,
    slug: c.slug,
    title: c.title,
    en: c.en,
    objectives: c.objectives.map(mdInline),
    lead: mdInline(c.lead),
    summary: c.summary.map(mdInline),
    keywords: c.keywords.map((k) => keywordView(m, c, k)),
    map: c.map ? mapView(c.map) : undefined,
    sections: c.sections.map((s) => ({ id: s.id, h: s.h, body: md(s.body) })),
    formulas: c.formulas.map((f) => ({ name: f.name, tex: tex(f.tex, true), when: mdInline(f.when) })),
    derivations: c.derivations.map((d) => ({
      id: d.id,
      title: mdInline(d.title),
      steps: d.steps.map((s) => ({ label: s.label, tex: s.tex ? tex(s.tex, true) : undefined, text: s.text ? mdInline(s.text) : undefined })),
    })),
    examples: c.examples.map((e) => ({ id: e.id, source: e.source, question: md(e.question), solution: md(e.solution), answer: mdInline(e.answer) })),
    visuals: c.visuals.map((v) => visualView(m, c, v)),
    questions: c.questions
      .filter(checkable)
      .map(questionView)
      .filter((q): q is QuestionView => !!q),
  };
}

export type DerivationView = ReturnType<typeof chapterView>["derivations"][number];

/** 숫자 표를 열 이름 → 값 배열로 바꿉니다(브라우저 컴포넌트에 넘기기 쉽게). */
function series(t: DataTable | undefined): Series {
  if (!t) return {};
  return Object.fromEntries(t.columns.map((col, i) => [col, t.rows.map((r) => r[i])]));
}

/** 시각화: 설명은 HTML로, 참조한 물성표는 값 배열로 붙여 넘깁니다. */
export function visualView(m: Module, c: Chapter, v: Visual) {
  const base = {
    /** 가벼운 그림(도식·순서도·수지)은 카드 본문 위에 놓고 카드 폭을 넓히지 않습니다 */
    light: v.kind === "schematic" || v.kind === "flow" || v.kind === "balance" || v.kind === "plot",
    id: v.id,
    title: mdInline(v.title),
    caption: v.caption ? md(v.caption) : undefined,
    predict: v.predict && { q: mdInline(v.predict.q), options: v.predict.options.map(mdInline), answer: v.predict.answer, explain: mdInline(v.predict.explain) },
    sectionId: v.section ? c.sections.find((s) => s.h === v.section)?.id : undefined,
  };
  switch (v.kind) {
    case "pressure":
      return { ...base, kind: v.kind, patm: v.patm, fluid: v.fluid, rho: v.rho, range: v.range };
    case "phase":
      return {
        ...base,
        kind: v.kind,
        sat: series(m.data[v.table]),
        sub: v.sublimation ? series(m.data[v.sublimation]) : undefined,
        fusion: v.fusion ? series(m.data[v.fusion]) : undefined,
        scenes: v.scenes,
      };
    case "piston":
      return {
        ...base,
        kind: v.kind,
        diagram: v.diagram,
        stops: v.stops,
        table: series(m.data[v.table]),
        states: v.states.map((s) => ({ label: s.label, P: s.P, T: s.T, v: s.v, note: s.note ? mdInline(s.note) : undefined })),
      };
    case "steady-flow":
      return {
        ...base,
        kind: v.kind,
        devices: v.devices.map((d) => ({ name: d.name, shape: d.shape, assume: mdInline(d.assume), eq: tex(d.eq, true), note: d.note ? mdInline(d.note) : undefined, q: d.q, w: d.w, dh: d.dh, dke: d.dke })),
      };
    case "compressibility": {
      const t = v.saturated ? series(m.data[v.saturated.table]) : undefined;
      const sat = v.saturated && t
        ? { label: mdInline(v.saturated.label), pts: t.T.map((T, i) => [t.P[i] / v.saturated!.Pc, (t.P[i] * t.vg[i]) / (v.saturated!.R * (T + 273.15))] as [number, number]) }
        : undefined;
      return { ...base, kind: v.kind, tr: v.tr, prMax: v.prMax, sat };
    }
    case "schematic":
      return { ...base, kind: v.kind, figure: v.figure, labels: v.labels };
    case "flow":
      return { ...base, kind: v.kind, steps: v.steps.map((s) => ({ title: mdInline(s.title), text: s.text ? mdInline(s.text) : undefined })) };
    case "balance":
      return { ...base, kind: v.kind, unit: v.unit, max: v.max, inLabel: v.inLabel, outLabel: v.outLabel, rateLabel: v.rateLabel, storeLabel: v.storeLabel, up: v.up, steady: v.steady, down: v.down };
    case "plot":
      return {
        ...base,
        kind: v.kind,
        x: v.x,
        y: v.y,
        param: v.param ? { label: v.param.label, unit: v.param.unit } : undefined,
        curves: v.curves.map((c) => ({ label: c.label, dash: c.dash })),
        readouts: v.readouts.map((r) => ({ label: r.label, unit: r.unit })),
        ...plotData(v),
      };
    case "pv-work":
      return { ...base, kind: v.kind, start: v.start, v2: v.v2, p2: v.p2, paths: v.paths.map((p) => ({ label: p.label, n: p.n, via: p.via })) };
  }
}

export type Series = Record<string, number[]>;
export type VisualView = ReturnType<typeof visualView>;
