// 서버(빌드) 전용: 모듈 콘텐츠로 테스트용 문제은행을 만듭니다.
// 계산형은 매개변수 조합을 미리 뽑아 정답까지 계산해 두므로 브라우저에서 mathjs가 필요 없습니다.
import { evaluate } from "mathjs";
import type { Chapter, Module } from "../content/load";
import type { CaseData, Question } from "../content/schema";
import { md, mdInline, tex } from "../markdown";
import { mapView } from "../view";
import { rng, shuffle } from "./rng";
import type { Bank, BankItem, BlankItem, CaseView, CaseVariant, DeriveItem, StepView, Variant } from "./types";
import { formatNum, formatParam } from "./vars";

type Param = { min: number; max: number; step: number };
type Scope = { values: Record<string, string>; scope: Record<string, number> };

/** 한 문항에서 미리 만들어 두는 변형 수 */
const MAX_VARIANTS = 24;

function paramRange(p: Param): { v: number; s: string }[] {
  const n = Math.round((p.max - p.min) / p.step);
  return Array.from({ length: n + 1 }, (_, i) => {
    const s = formatParam(p.min + i * p.step, p.step);
    return { v: Number(s), s };
  });
}

/** 매개변수 조합: 조합 수가 적으면 전부, 많으면 시드로 겹치지 않게 MAX_VARIANTS개 */
function scopes(seed: string, params: Record<string, Param> | undefined): Scope[] {
  const names = Object.keys(params ?? {});
  if (!names.length) return [{ values: {}, scope: {} }];
  const ranges = names.map((k) => paramRange(params![k]));
  const total = ranges.reduce((n, r) => n * r.length, 1);
  const pick = (idx: number[]): Scope => ({
    values: Object.fromEntries(names.map((k, i) => [k, ranges[i][idx[i]].s])),
    scope: Object.fromEntries(names.map((k, i) => [k, ranges[i][idx[i]].v])),
  });
  if (total <= MAX_VARIANTS) {
    const out: Scope[] = [];
    for (let t = 0; t < total; t++) {
      let rest = t;
      out.push(pick(ranges.map((r) => {
        const i = rest % r.length;
        rest = Math.floor(rest / r.length);
        return i;
      })));
    }
    return out;
  }
  const r = rng(seed);
  const seen = new Set<string>();
  const out: Scope[] = [];
  for (let tries = 0; out.length < MAX_VARIANTS && tries < MAX_VARIANTS * 20; tries++) {
    const idx = ranges.map((rg) => Math.floor(r() * rg.length));
    const key = idx.join(",");
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(pick(idx));
  }
  return out;
}

const value = (answer: number | string, scope: Record<string, number>) =>
  typeof answer === "number" ? answer : Number(evaluate(answer, scope));

const stepView = (s: Chapter["derivations"][number]["steps"][number]): StepView => ({
  label: s.label,
  text: s.text ? mdInline(s.text) : undefined,
  tex: s.tex ? tex(s.tex, true) : undefined,
});

/** 가정 단계를 선지 한 줄로: 문장 + 인라인 수식 */
const assumeOption = (s: { text?: string; tex?: string }) =>
  [s.text ? mdInline(s.text) : "", s.tex ? tex(s.tex) : ""].filter(Boolean).join(" ");

function deriveItem(m: Module, q: Extract<Question, { type: "derive" }>, base: Omit<DeriveItem, "type" | "mode" | "title" | "steps">): DeriveItem | undefined {
  const all = m.chapterData.flatMap((c) => c.derivations);
  const d = all.find((x) => x.id === q.derivation);
  if (!d) return undefined;
  const others = all.filter((x) => x.id !== d.id);
  const item: DeriveItem = { ...base, type: "derive", mode: q.mode, title: mdInline(d.title), steps: d.steps.map(stepView) };
  const r = rng(q.id);
  if (q.mode === "fill") {
    const hidden = q.step ? q.step - 1 : d.steps.findLastIndex((s) => s.tex);
    const correct = d.steps[hidden].tex!;
    const pool = shuffle(r, others.flatMap((x) => x.steps.flatMap((s) => (s.tex ? [s.tex] : []))));
    const wrong = [...new Set([...q.distractors, ...pool])].filter((t) => t !== correct).slice(0, 3);
    return { ...item, hidden, choices: [correct, ...wrong].map((t) => tex(t, true)) };
  }
  if (q.mode === "assume") {
    const hidden = d.steps.findIndex((s) => s.label.includes("가정"));
    const correct = assumeOption(d.steps[hidden]);
    const pool = shuffle(r, others.flatMap((x) => x.steps.filter((s) => s.label.includes("가정")).map(assumeOption)));
    const wrong = [...new Set([...q.distractors.map(mdInline), ...pool])].filter((t) => t !== correct).slice(0, 3);
    return { ...item, hidden, choices: [correct, ...wrong] };
  }
  return item;
}

function blankItem(m: Module, c: Chapter): BlankItem | undefined {
  if (!c.map || c.map.nodes.length < 3) return undefined;
  // 단어 은행의 오답 후보: 다른 장의 키워드 용어
  const others = m.chapterData.filter((x) => x.no !== c.no).flatMap((x) => x.keywords.map((k) => k.term));
  return {
    id: `${m.id}-${String(c.no).padStart(2, "0")}-blank`,
    type: "blank",
    chapters: [c.no],
    difficulty: 1,
    source: "키워드 맵에서 자동 생성",
    q: md("키워드 맵의 빈칸에 알맞은 용어를 단어 은행에서 고르세요."),
    explain: "",
    map: mapView(c.map),
    terms: Object.fromEntries(c.keywords.map((k) => [k.id, { term: k.term, kind: k.kind, desc: k.desc.map(mdInline).join(" · ") }])),
    others: shuffle(rng(c.slug), others).slice(0, 6),
  };
}

function questionItem(m: Module, q: Question): BankItem | undefined {
  const base = { id: q.id, chapters: q.chapters, difficulty: q.difficulty, source: q.source, q: md(q.q), explain: md(q.explain) };
  switch (q.type) {
    case "ox":
      return { ...base, type: "ox", answer: q.answer };
    case "mc":
      return { ...base, type: "mc", options: q.options.map(mdInline), answer: q.answer };
    case "calc": {
      const variants: Variant[] = scopes(q.id, q.params)
        .map(({ values, scope }) => ({ values, answer: value(q.answer, scope) }))
        .filter((v) => Number.isFinite(v.answer));
      return { ...base, type: "calc", unit: q.unit, tol: q.tol, variants };
    }
    case "derive":
      return deriveItem(m, q, base);
  }
}

export function buildBank(m: Module): Bank {
  const items: BankItem[] = [];
  for (const c of m.chapterData) {
    const b = blankItem(m, c);
    if (b) items.push(b);
    for (const q of c.questions) {
      const it = questionItem(m, q);
      if (it) items.push(it);
    }
  }
  return { module: m.id, chapters: m.chapterData.map((c) => ({ no: c.no, title: c.title })), items };
}

export function buildCase(cs: CaseData): CaseView {
  const params: Record<string, Param> = {};
  for (const s of cs.steps) if (s.type === "calc") Object.assign(params, s.params ?? {});
  const variants: CaseVariant[] = [];
  for (const { values, scope } of scopes(cs.id, params)) {
    const vals = { ...values };
    const sc = { ...scope };
    const answers: Record<string, number> = {};
    let ok = true;
    for (const s of cs.steps) {
      if (s.type !== "calc") continue;
      const v = value(s.answer, sc);
      if (!Number.isFinite(v)) ok = false;
      answers[s.key] = v;
      sc[s.key] = v;
      vals[s.key] = formatNum(v);
    }
    if (ok) variants.push({ values: vals, answers });
  }
  return {
    id: cs.id,
    title: cs.title,
    chapters: cs.chapters,
    difficulty: cs.difficulty,
    source: cs.source,
    intro: cs.intro ? md(cs.intro) : undefined,
    steps: cs.steps.map((s) =>
      s.type === "calc"
        ? { key: s.key, type: "calc", q: md(s.q), unit: s.unit, tol: s.tol, explain: md(s.explain) }
        : { key: s.key, type: "mc", q: md(s.q), options: s.options.map(mdInline), answer: s.answer, explain: md(s.explain) },
    ),
    variants,
  };
}
