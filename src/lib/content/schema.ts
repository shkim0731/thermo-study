// 콘텐츠 파일 스키마 (설계서 docs/architecture.md 6·7절).
// YAML/Markdown 파일은 이 스키마로 검증된 뒤에만 화면에 쓰입니다.
import { z } from "zod";
import { LABELS as FLUID1_SCENES } from "./scenes/fluid1";
import { LABELS as FLUID2_SCENES } from "./scenes/fluid2";
import { LABELS as THERMO1_SCENES } from "./scenes/thermo1";
import { LABELS as THERMO2_SCENES } from "./scenes/thermo2";

z.config(z.locales.ko());

const id = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "영문 소문자·숫자·하이픈만 쓸 수 있습니다");
const text = z.string().min(1);
const chapterNo = z.number().int().positive();

// ── 모듈 ────────────────────────────────────────────────
/** 맵 노드: 격자 위치(row = 위에서부터 단계, col = 왼쪽에서부터 칸. col은 1.5처럼 칸 사이도 가능)와 상자에 적을 한 줄 */
export const mapNodeSchema = z.object({
  k: id,
  row: z.number().int().min(0),
  col: z.number().min(0),
  /** 상자 안 용어 아래에 적는 짧은 식·말(Markdown 한 줄, $…$ 가능) */
  note: z.string().optional(),
});

/** [상위 키워드, 하위 키워드, 관계 말] 또는 4번째 값 condition(조건 관계, 점선) */
export const mapEdgeSchema = z.union([
  z.tuple([id, id, z.string()]),
  z.tuple([id, id, z.string(), z.literal("condition")]),
]);

export const keywordMapSchema = z.object({
  center: z.string().optional(),
  nodes: z.array(mapNodeSchema).min(1),
  edges: z.array(mapEdgeSchema).default([]),
});

/** 과목의 큰 흐름(예: 열 → 일). 그림은 CourseFlow.tsx가 그리고, 글은 여기서 받습니다 */
export const flowParts = ["system", "balance", "limit", "cycle"] as const;
export const legendMarks = ["heat", "work", "mass", "boundary", "hot", "cold", "state", "force", "pressure", "velocity", "wall"] as const;
const flowEnd = z.object({ label: text, note: text });
export const flowSchema = z.object({
  headline: text,
  tagline: text,
  // 열역학형 그림(주어진 것 → 장치 → 원하는 것, 아래로 버려지는 것)
  given: flowEnd.optional(),
  want: flowEnd.optional(),
  waste: flowEnd.optional(),
  system: text.optional(),
  sink: text.optional(),
  /** 사슬형 그림: 왼쪽에서 오른쪽으로 잇는 상자(nodes)와 끝에서 갈라지는 가지(ends). 단계는 on으로 켤 상자 id를 고릅니다 */
  chain: z.object({ nodes: z.array(z.object({ id, label: text, note: text })).min(2).max(4), ends: z.array(z.object({ id, label: text, note: text })).min(1).max(3) }).optional(),
  /** 흐름의 단계: 그림의 어느 부분(part)을 맡는지, 어느 장이 속하는지 */
  stages: z.array(z.object({ id, title: text, question: text, part: z.enum(flowParts).optional(), on: z.array(id).optional(), chapters: z.array(chapterNo).min(1) })).min(2).max(5),
  /** 장별 역할: 이 장이 답하는 질문, 앞에서 받는 것, 다음에 넘기는 것 */
  roles: z.array(z.object({ chapter: chapterNo, question: text, takes: text, gives: text })),
  /** 그림 규칙(범례): 표시는 코드가 그리고 뜻은 여기서 */
  legend: z.array(z.object({ mark: z.enum(legendMarks), label: text, note: text })).optional(),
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
  flow: flowSchema.optional(),
});

// ── 챕터 ────────────────────────────────────────────────
export const keywordKinds = ["concept", "law", "equation", "condition", "application"] as const;

export const keywordSchema = z.object({
  id,
  term: text,
  en: text,
  kind: z.enum(keywordKinds),
  /** 과목의 큰 흐름(module.yaml flow)에서 이 키워드가 맡는 역할, 한 줄 */
  role: z.string().optional(),
  /** 요점: 짧은 구절 여러 줄(개괄식). 한 줄이면 문자열로 적어도 됩니다. */
  desc: z.union([text, z.array(text).min(1)]).transform((v) => (Array.isArray(v) ? v : [v])),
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

// ── 시각화 (상태 그래프·피스톤 그림) ─────────────────────
// 그리는 방법은 코드(src/components/visual), 상태값·설명은 여기 YAML에 둡니다.
const pos = z.number().positive();
const visualBase = {
  id,
  title: text,
  /** 그림 아래 설명(Markdown) */
  caption: z.string().optional(),
  /** 넣을 섹션(concepts.md의 ## 제목). 없으면 '그래프로 보기' 블록에 모읍니다. */
  section: z.string().optional(),
  /** 그림을 만지기 전에 묻는 예측 질문(선택): 고른 뒤 그림으로 확인하고 풀이를 엽니다 */
  predict: z.object({ q: text, options: z.array(text).min(2).max(4), answer: z.number().int().min(0), explain: text }).optional(),
};

/** 절대압력·게이지압력·대기압 관계와 액주계 */
export const pressureVisualSchema = z.object({
  ...visualBase,
  kind: z.literal("pressure"),
  /** 대기압 kPa */
  patm: pos,
  /** 액주계 액체 이름과 밀도 kg/m³ */
  fluid: text,
  rho: pos,
  /** 슬라이더 범위(절대압력 kPa) */
  range: z.tuple([z.number().min(0), pos]),
});

/** P-T 상평형도: 온도·압력을 골라 상(phase)을 찾습니다 */
export const phaseVisualSchema = z.object({
  ...visualBase,
  kind: z.literal("phase"),
  /** 포화표 data/<이름>.yaml (열: T, P, …) */
  table: id,
  /** 승화선 data/<이름>.yaml (열: T, P) */
  sublimation: id.optional(),
  /** 융해선 data/<이름>.yaml (열: T, P) */
  fusion: id.optional(),
  /** 재생 장면: 시작 [T °C, P kPa]에서 끝 [T, P]로 점을 옮깁니다 */
  scenes: z.array(z.object({ label: text, from: z.tuple([z.number(), pos]), to: z.tuple([z.number(), pos]) })).default([]),
});

/** 피스톤-실린더 과정: 상태점들을 잇는 경로를 T-v 또는 P-v 선도와 함께 움직여 봅니다 */
export const pistonVisualSchema = z.object({
  ...visualBase,
  kind: z.literal("piston"),
  /** 포화표 data/<이름>.yaml (열: T, P, vf, vg) */
  table: id,
  diagram: z.enum(["Tv", "Pv"]),
  /** 멈춤쇠(stops) 위치의 비체적 m³/kg */
  stops: pos.optional(),
  /** 상태점: 압력 kPa, 온도 °C, 비체적 m³/kg. note는 이 상태로 가는 구간 설명 */
  states: z.array(z.object({ label: text, P: pos, T: z.number(), v: pos, note: z.string().optional() })).min(2),
});

/** P-V 선도 위 경계 이동 일(면적) 비교 */
export const pvWorkVisualSchema = z
  .object({
    ...visualBase,
    kind: z.literal("pv-work"),
    /** 상태 1 [P kPa, V m³] */
    start: z.tuple([pos, pos]),
    /** 상태 2의 체적 m³ */
    v2: pos,
    /** 상태 2의 압력 kPa. via 경로나 n을 적지 않은 경로에 필요 */
    p2: pos.optional(),
    /** n: 폴리트로픽 지수(없으면 상태 1·2를 잇는 값) · via: pv(정압→정적), vp(정적→정압), line(직선) */
    paths: z.array(z.object({ label: text, n: z.number().min(0).optional(), via: z.enum(["pv", "vp", "line"]).optional() })).min(1),
  })
  .refine((v) => v.p2 !== undefined || v.paths.every((p) => p.n !== undefined && !p.via), "n이 없거나 via를 쓰는 경로가 있으면 p2가 필요합니다");

/** 정상유동 장치의 단위 질량당 에너지 수지 q − w = Δh + Δke (kJ/kg) */
export const steadyFlowVisualSchema = z.object({
  ...visualBase,
  kind: z.literal("steady-flow"),
  devices: z
    .array(
      z
        .object({
          name: text,
          /** 그림 모양 */
          shape: z.enum(["nozzle", "diffuser", "turbine", "compressor", "pump", "valve", "hex"]),
          /** 가정(Markdown 한 줄) */
          assume: text,
          /** 줄어든 식(TeX, $ 없이) */
          eq: text,
          note: z.string().optional(),
          q: z.number(),
          w: z.number(),
          dh: z.number(),
          dke: z.number().default(0),
        })
        .refine((d) => Math.abs(d.q - d.w - d.dh - d.dke) <= 0.01 * Math.max(1, Math.abs(d.q), Math.abs(d.w), Math.abs(d.dh), Math.abs(d.dke)), "q − w = Δh + Δke가 맞지 않습니다"),
    )
    .min(1),
});

/** 압축성 인자 Z–Pr 선도: 판데르발스 식(환산형)으로 Tr별 곡선을 그리고, 포화증기 실측값을 겹쳐 봅니다 */
export const compressibilityVisualSchema = z.object({
  ...visualBase,
  kind: z.literal("compressibility"),
  /** 그릴 환산 온도 Tr (1 이상: 2상 영역을 피함) */
  tr: z.array(z.number().min(1)).min(1),
  /** 가로축 최대 환산 압력 */
  prMax: pos.default(8),
  /** 겹쳐 볼 포화증기 표 data/<이름>.yaml (열: T °C, P kPa, vg) */
  saturated: z.object({ table: id, label: text, R: pos, Pc: pos }).optional(),
});

/** 개념 도식: 모양은 코드(Schematic.tsx), 그림 속 글자는 labels. 도식마다 꼭 필요한 글자 키가 정해져 있습니다. */
const BASE_SCHEMATIC_LABELS = {
  "system-types": ["isolated", "closed", "open", "mass", "heat", "work"],
  "split-properties": ["whole", "half", "same", "split", "extensive", "intensive"],
  "pv-cycle": ["p", "v", "a", "b"],
  "energy-forms": ["internal", "kinetic", "potential", "ground"],
  "zeroth-law": ["c", "eq1", "eq2", "result"],
  "phase-check": ["axis", "vf", "vg", "liquid", "mix", "vapor", "cond1", "cond2", "cond3"],
  "energy-balance": ["system", "de", "q", "qNote", "w", "wNote"],
  "work-forms": ["boundary", "boundaryEq", "shaft", "shaftEq", "electric", "electricEq", "spring", "springEq"],
  "heat-modes": ["conduction", "conductionNote", "convection", "convectionNote", "radiation", "radiationNote", "hot", "cold", "flow"],
  "cv-cp": ["cv", "cvNote", "cp", "cpNote", "heat", "work"],
  "flow-work": ["cv", "plug", "push", "dx", "work", "carry"],
  "sfee-cv": ["cv", "inside", "inlet", "exit", "q", "w"],
  "multi-cv": ["cv", "turbine", "s1", "s2", "s3", "w"],
  "power-plant": ["boiler", "turbine", "condenser", "pump", "qh", "wt", "ql", "wp"],
  "tank-fill": ["line", "valve", "tank", "result"],
  // 5~8장
  "heat-engine": ["hot", "cold", "device", "qh", "ql", "w"],
  "heat-pump": ["hot", "cold", "device", "qh", "ql", "w"],
  "second-law": ["kp", "kpNote", "cl", "clNote", "hot", "cold", "q", "w"],
  "carnot-cycle": ["p", "v", "t", "s", "th", "tl", "qh", "ql", "net"],
  "ts-area": ["t", "s", "path", "area"],
  "entropy-gen": ["system", "change", "gen", "transfer", "q", "balance"],
  "isentropic-eff": ["h", "s", "p1", "p2", "ideal", "actual"],
  "bar-split": ["total", "a", "b"],
  // 9~10장
  "cycle-loop": ["top", "right", "bottom", "left", "topQ", "bottomQ", "leftW"],
  "rankine-ts": ["t", "s", "high", "low", "qin", "qout"],
  "refrig-ts": ["t", "s", "high", "low", "qin", "qout"],
  "brayton-ts": ["t", "s", "high", "low", "qin", "qout"],
  "air-cycles": ["p", "v", "otto", "diesel", "qin", "qout"],
  // ── 유체역학 (SchematicFluid.tsx) ──
  "shear-flow": ["top", "bottom", "u", "gap", "tau", "profile"],
  capillary: ["tube", "h", "theta", "sigma", "liquid"],
  hydrostatic: ["surface", "depth", "p0", "p", "note"],
  "plane-force": ["surface", "gate", "fr", "centroid", "cp", "prism"],
  buoyancy: ["body", "fb", "w", "displaced", "surface"],
  "streamline-particle": ["s", "n", "p1", "p2", "weight", "velocity"],
  pitot: ["static", "stagnation", "flow", "dh"],
  venturi: ["a1", "a2", "u1", "u2", "p1", "p2"],
  "free-jet": ["surface", "h", "jet", "u"],
  "euler-lagrange": ["euler", "lagrange", "point", "particle"],
  "flow-lines": ["streamline", "pathline", "streakline", "note"],
  rtt: ["system", "cv", "in", "out", "t0", "t1"],
  "momentum-cv": ["cv", "in", "out", "force", "p1", "p2"],
  "jet-vane": ["jet", "vane", "force", "u"],
  "energy-line": ["egl", "hgl", "loss", "pump", "datum"],
  "fluid-element": ["translate", "stretch", "rotate", "shear"],
  "element-forces": ["normal", "shear", "body", "dx", "dy"],
  "plate-flows": ["couette", "poiseuille", "u", "dpdx", "h"],
  "potential-flows": ["uniform", "source", "vortex"],
  "model-prototype": ["model", "prototype", "geo", "kin", "dyn"],
  "pipe-entrance": ["entrance", "developed", "le", "profile"],
  "pipe-profiles": ["laminar", "turbulent", "umax", "mean"],
  "pipe-loss": ["major", "minor", "p1", "p2", "l", "d"],
  "drag-lift": ["flow", "drag", "lift", "pressure", "shear", "chord"],
  "boundary-layer": ["laminar", "transition", "turbulent", "delta", "u", "x"],
  separation: ["bluff", "streamlined", "wake", "sep"],
} as const;

/** 그래프 앞의 상황 도식(묶음별 파일). 이름이 겹치면 뒤의 것이 앞을 덮으므로 여기서 막습니다. */
const SCENE_GROUPS = [THERMO1_SCENES, THERMO2_SCENES, FLUID1_SCENES, FLUID2_SCENES] as const;
{
  const seen = new Set<string>(Object.keys(BASE_SCHEMATIC_LABELS));
  for (const g of SCENE_GROUPS)
    for (const k of Object.keys(g)) {
      if (seen.has(k)) throw new Error(`도식 이름 ${k}가 두 번 정의되었습니다`);
      seen.add(k);
    }
}

export const SCHEMATIC_LABELS = { ...BASE_SCHEMATIC_LABELS, ...THERMO1_SCENES, ...THERMO2_SCENES, ...FLUID1_SCENES, ...FLUID2_SCENES };
type SchematicFigure = keyof typeof SCHEMATIC_LABELS;

export const schematicVisualSchema = z
  .object({
    ...visualBase,
    kind: z.literal("schematic"),
    figure: z.enum(Object.keys(SCHEMATIC_LABELS) as [SchematicFigure, ...SchematicFigure[]]),
    labels: z.record(z.string(), z.string()),
  })
  .superRefine((v, ctx) => {
    for (const k of SCHEMATIC_LABELS[v.figure]) if (!v.labels[k]) ctx.addIssue({ code: "custom", message: `도식 ${v.figure}에는 labels.${k}가 필요합니다` });
  });

/** 순서도: 단계 상자를 화살표로 잇습니다 */
export const flowVisualSchema = z.object({
  ...visualBase,
  kind: z.literal("flow"),
  steps: z.array(z.object({ title: text, text: z.string().optional() })).min(2),
});

/** 검사체적 수지: 들어오는 양·나가는 양을 바꾸면 안에 쌓인 양이 변합니다 */
export const balanceVisualSchema = z.object({
  ...visualBase,
  kind: z.literal("balance"),
  unit: text,
  max: pos,
  inLabel: text,
  outLabel: text,
  rateLabel: text,
  storeLabel: text,
  /** 늘어날 때·같을 때·줄어들 때 보여 줄 설명 */
  up: text,
  steady: text,
  down: text,
});

/**
 * 함수 그래프: 식(mathjs, 가로축 변수는 x)을 곡선으로 그리고, 슬라이더(param)로 조건을 바꿔 봅니다.
 * 값은 서버에서 미리 계산하므로 슬라이더 단계는 41개 이하로 둡니다.
 */
const varName = z.string().regex(/^[A-Za-z][A-Za-z0-9]*$/, "변수 이름은 영문·숫자만 씁니다");
export const plotVisualSchema = z.object({
  ...visualBase,
  kind: z.literal("plot"),
  x: z.object({ label: text, min: z.number(), max: z.number(), log: z.boolean().default(false) }),
  /** min·max를 비우면 곡선에 맞춥니다 */
  y: z.object({ label: text, min: z.number().optional(), max: z.number().optional(), log: z.boolean().default(false) }),
  /** 슬라이더로 바꾸는 값 */
  param: z.object({ name: varName, label: text, min: z.number(), max: z.number(), step: pos, value: z.number(), unit: z.string().default("") }).optional(),
  /** 식에서 쓰는 상수 */
  consts: z.record(varName, z.number()).default({}),
  curves: z.array(z.object({ label: text, expr: text, dash: z.boolean().default(false) })).min(1).max(4),
  /** 슬라이더 값에서 계산해 그림 아래에 보여 줄 값(식에 x는 쓰지 않습니다) */
  readouts: z.array(z.object({ label: text, expr: text, unit: z.string().default("") })).default([]),
});

export const visualSchema = z.union([
  plotVisualSchema,
  pressureVisualSchema,
  phaseVisualSchema,
  pistonVisualSchema,
  pvWorkVisualSchema,
  steadyFlowVisualSchema,
  compressibilityVisualSchema,
  schematicVisualSchema,
  flowVisualSchema,
  balanceVisualSchema,
]);

/** content/<module>/data/<이름>.yaml: 물성표 같은 숫자 표 */
export const dataTableSchema = z
  .object({ title: text, source: text, columns: z.array(text).min(2), rows: z.array(z.array(z.number())).min(2) })
  .refine((t) => t.rows.every((r) => r.length === t.columns.length), "각 행의 값 개수가 columns와 같아야 합니다");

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
  visuals: z.array(visualSchema).default([]),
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

export type Flow = z.infer<typeof flowSchema>;
export type ModuleMeta = z.infer<typeof moduleSchema>;
export type KeywordMap = z.infer<typeof keywordMapSchema>;
export type MapEdge = z.infer<typeof mapEdgeSchema>;
export type Keyword = z.infer<typeof keywordSchema>;
export type KeywordKind = (typeof keywordKinds)[number];
export type ChapterData = z.infer<typeof chapterSchema>;
export type Question = z.infer<typeof questionSchema>;
export type CaseData = z.infer<typeof caseSchema>;
export type Notation = z.infer<typeof notationSchema>;
export type Visual = z.infer<typeof visualSchema>;
export type DataTable = z.infer<typeof dataTableSchema>;
