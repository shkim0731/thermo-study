// 콘텐츠 파일 스키마 (설계서 docs/architecture.md 6·7절).
// YAML/Markdown 파일은 이 스키마로 검증된 뒤에만 화면에 쓰입니다.
import { z } from "zod";

z.config(z.locales.ko());

const id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "영문 소문자·숫자·하이픈만 쓸 수 있습니다");
const text = z.string().min(1);
const chapterNo = z.number().int().positive();

// ── 모듈 ────────────────────────────────────────────────
export const mapNodeSchema = z.object({
  k: id,
  x: z.number().min(0).max(1).optional(),
  y: z.number().min(0).max(1).optional(),
});

/** [출발 키워드, 도착 키워드, 관계 말] 또는 4번째 값 condition(조건 관계, 점선) */
export const mapEdgeSchema = z.union([
  z.tuple([id, id, z.string()]),
  z.tuple([id, id, z.string(), z.literal("condition")]),
]);

export const keywordMapSchema = z.object({
  center: z.string().optional(),
  nodes: z.array(mapNodeSchema).min(1),
  edges: z.array(mapEdgeSchema).default([]),
});

export const moduleSchema = z.object({
  id,
  title: text,
  en: text,
  textbook: text,
  order: z.number().int(),
  /** 공개 범위의 교재 장 번호. 폴더가 아직 없는 장은 '준비 중'으로 표시 */
  chapters: z.array(chapterNo).min(1),
  /** 범위에 대한 짧은 메모(예: 5장은 집중용량법만) */
  scopeNote: z.string().optional(),
  /** 모듈 폴더 안의 Markdown 파일 이름 */
  overview: z.string().regex(/^[\w.-]+\.md$/, "모듈 폴더 안의 .md 파일 이름만 쓸 수 있습니다").optional(),
  map: keywordMapSchema.optional(),
});

// ── 챕터 ────────────────────────────────────────────────
export const keywordKinds = ["concept", "law", "equation", "condition", "application"] as const;

export const keywordSchema = z.object({
  id,
  term: text,
  en: text,
  kind: z.enum(keywordKinds),
  desc: text,
  /** 대표 수식(TeX, $ 없이) */
  eq: z.string().optional(),
  /** 응용 노드 도식 파일 이름(챕터 폴더의 img/ 안). 예: nozzle.svg */
  image: z
    .string()
    .regex(/^[\w.-]+\.(svg|png|jpg|jpeg|webp)$/, "img/ 폴더 안의 그림 파일 이름(svg·png·jpg·webp)만 쓸 수 있습니다")
    .optional(),
  /** 관련 섹션(concepts.md의 ## 제목). 없으면 제목·본문에서 용어를 찾아 자동으로 연결합니다. */
  sections: z.array(text).optional(),
});

export const formulaSchema = z.object({ name: text, tex: text, when: text });

export const derivationStepSchema = z
  .object({ label: text, tex: z.string().optional(), text: z.string().optional() })
  .refine((s) => s.tex || s.text, "tex 또는 text 중 하나는 있어야 합니다");

export const derivationSchema = z.object({ id, title: text, steps: z.array(derivationStepSchema).min(2) });

export const exampleSchema = z.object({ id, source: text, question: text, solution: text, answer: text });

export const chapterSchema = z.object({
  no: chapterNo,
  title: text,
  en: text,
  objectives: z.array(text).default([]),
  lead: text,
  summary: z.array(text).default([]),
  keywords: z.array(keywordSchema).default([]),
  map: keywordMapSchema.optional(),
  formulas: z.array(formulaSchema).default([]),
  derivations: z.array(derivationSchema).default([]),
  examples: z.array(exampleSchema).default([]),
});

// ── 문제 ────────────────────────────────────────────────
const questionBase = {
  id: z.string().regex(/^[a-z]+-\d{2}-(ox|mc|derive|calc|case)-\d{3}$/, "id 형식: 모듈-챕터-유형-번호 (예: thermo-04-mc-003)"),
  chapters: z.array(chapterNo).min(1),
  difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  keywords: z.array(id).default([]),
  source: text,
  inChapter: z.boolean().default(false),
  q: text,
  explain: text,
};

export const paramSchema = z
  .object({ min: z.number(), max: z.number(), step: z.number().positive() })
  .refine((p) => p.max >= p.min, "max는 min 이상이어야 합니다");

export const oxSchema = z.object({ ...questionBase, type: z.literal("ox"), answer: z.boolean() });

export const mcSchema = z
  .object({
    ...questionBase,
    type: z.literal("mc"),
    options: z.array(text).length(4, "4지선다는 선지가 4개여야 합니다"),
    answer: z.number().int().min(0).max(3),
  });

export const calcSchema = z.object({
  ...questionBase,
  type: z.literal("calc"),
  params: z.record(z.string(), paramSchema).optional(),
  /** mathjs 식 또는 고정 수치. q·explain에서 {변수}는 매개변수 값, {answer}는 정답으로 바뀝니다(수식 $…$ 밖에서만) */
  answer: z.union([z.number(), text]),
  unit: z.string().default(""),
  tol: z.number().positive().default(0.02),
});

export const deriveSchema = z.object({
  ...questionBase,
  type: z.literal("derive"),
  /** 챕터 derivations의 id */
  derivation: id,
  /** order: 단계 순서 배열 · fill: 가려진 단계의 식 고르기 · assume: 필요한 가정 고르기 */
  mode: z.enum(["order", "fill", "assume"]),
  /** fill에서 가릴 단계 번호(1부터). 없으면 마지막 수식 단계(결과식) */
  step: z.number().int().positive().optional(),
  /** fill·assume의 오답 선지(fill은 TeX, assume은 Markdown). 모자라면 같은 모듈의 다른 유도에서 채웁니다 */
  distractors: z.array(text).default([]),
});

export const questionSchema = z.discriminatedUnion("type", [oxSchema, mcSchema, calcSchema, deriveSchema]);
export const questionFileSchema = z.array(questionSchema);

/** 복합형: 각 단계는 calc 또는 mc 형식, uses로 앞 단계 답을 참조 */
const caseStepSchema = z.union([
  z.object({ key: id, type: z.literal("calc"), q: text, params: z.record(z.string(), paramSchema).optional(), answer: z.union([z.number(), text]), unit: z.string().default(""), tol: z.number().positive().default(0.02), uses: z.array(id).default([]), explain: text }),
  z.object({ key: id, type: z.literal("mc"), q: text, options: z.array(text).length(4), answer: z.number().int().min(0).max(3), uses: z.array(id).default([]), explain: text }),
]);

export const caseSchema = z.object({
  id,
  title: text,
  chapters: z.array(chapterNo).min(1),
  difficulty: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  keywords: z.array(id).default([]),
  source: text,
  intro: z.string().optional(),
  steps: z.array(caseStepSchema).min(2),
});

// ── 표기 규칙 ───────────────────────────────────────────
export const notationSchema = z.object({
  symbols: z.array(z.object({ sym: text, meaning: text, unit: z.string().optional() })).default([]),
  units: z.string().optional(),
  terms: z.record(z.string(), z.string()).default({}),
});

export type ModuleMeta = z.infer<typeof moduleSchema>;
export type KeywordMap = z.infer<typeof keywordMapSchema>;
export type MapEdge = z.infer<typeof mapEdgeSchema>;
export type Keyword = z.infer<typeof keywordSchema>;
export type KeywordKind = (typeof keywordKinds)[number];
export type ChapterData = z.infer<typeof chapterSchema>;
export type Question = z.infer<typeof questionSchema>;
export type CaseData = z.infer<typeof caseSchema>;
export type Notation = z.infer<typeof notationSchema>;
