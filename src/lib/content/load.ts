// content/ 폴더를 읽어 검증된 데이터로 돌려주는 로더. 빌드(서버)와 validate 스크립트에서만 씁니다.
import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";
import { z } from "zod";
import {
  caseSchema,
  chapterSchema,
  dataTableSchema,
  moduleSchema,
  notationSchema,
  questionFileSchema,
  type CaseData,
  type ChapterData,
  type DataTable,
  type ModuleMeta,
  type Notation,
  type Question,
} from "./schema";
import { checkModules } from "./check";

export const CONTENT_DIR = path.join(process.cwd(), "content");

export type Section = { id: string; h: string; body: string };

export type Chapter = ChapterData & {
  /** URL·폴더 이름 (ch04) */
  slug: string;
  sections: Section[];
  questions: Question[];
};

export type Module = ModuleMeta & {
  /** content/ 아래 폴더 이름 */
  dir: string;
  overviewMd?: string;
  notation?: Notation;
  /** 폴더가 있는(작성된) 챕터만, 장 번호 순 */
  chapterData: Chapter[];
  cases: CaseData[];
  /** data/<이름>.yaml 숫자 표 */
  data: Record<string, DataTable>;
};

export const chapterSlug = (no: number) => `ch${String(no).padStart(2, "0")}`;

/** 파일 단위로 읽고 검증하다 난 오류를 모아 둡니다(스크립트가 한꺼번에 보여 주도록). */
export class ContentError extends Error {
  constructor(public problems: string[]) {
    super(`콘텐츠 오류 ${problems.length}건:\n- ${problems.join("\n- ")}`);
  }
}

const rel = (p: string) => path.relative(process.cwd(), p).replaceAll("\\", "/");

function readParsed<S extends z.ZodType>(file: string, schema: S, problems: string[]): z.output<S> | undefined {
  try {
    const raw = YAML.parse(fs.readFileSync(file, "utf8"));
    const r = schema.safeParse(raw);
    if (r.success) return r.data;
    for (const issue of r.error.issues) problems.push(`${rel(file)} › ${issue.path.join(".") || "(최상위)"}: ${issue.message}`);
  } catch (e) {
    problems.push(`${rel(file)}: ${(e as Error).message}`);
  }
  return undefined;
}

/** concepts.md를 `##` 제목 단위 섹션으로 나눕니다. 첫 `##` 앞의 내용은 쓰지 않습니다. */
export function splitSections(md: string): Section[] {
  return md
    .split(/^## /m)
    .slice(1)
    .map((block, i) => {
      const nl = block.indexOf("\n");
      const h = (nl < 0 ? block : block.slice(0, nl)).trim();
      const body = nl < 0 ? "" : block.slice(nl + 1).trim();
      return { id: `s${i + 1}`, h, body };
    });
}

const exists = (p: string) => fs.existsSync(p);
const dirs = (p: string) =>
  exists(p) ? fs.readdirSync(p, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort() : [];
const files = (p: string, ext: string) => (exists(p) ? fs.readdirSync(p).filter((f) => f.endsWith(ext)).sort() : []);

function loadModule(dir: string, problems: string[]): Module | undefined {
  const meta = readParsed(path.join(dir, "module.yaml"), moduleSchema, problems);
  if (!meta) return undefined;

  const overviewFile = path.join(/*turbopackIgnore: true*/ dir, meta.overview ?? "overview.md");
  const notationFile = path.join(dir, "notation.yaml");

  // 문제: questions/chNN.yaml → 챕터별 배열
  const questionsByFile = new Map<string, Question[]>();
  for (const f of files(path.join(dir, "questions"), ".yaml")) {
    const qs = readParsed(path.join(dir, "questions", f), questionFileSchema, problems);
    if (!qs) continue;
    const slug = f.replace(/\.yaml$/, "");
    for (const q of qs) {
      const no = q.id.split("-")[1];
      if (`ch${no}` !== slug) problems.push(`${rel(dir)}/questions/${f} › ${q.id}: id의 챕터 번호(${no})가 파일 이름과 다릅니다`);
    }
    questionsByFile.set(slug, qs);
  }

  // 숫자 표: data/<이름>.yaml
  const data: Record<string, DataTable> = {};
  for (const f of files(path.join(dir, "data"), ".yaml")) {
    const tb = readParsed(path.join(dir, "data", f), dataTableSchema, problems);
    if (tb) data[f.replace(/\.yaml$/, "")] = tb;
  }

  const chapterData: Chapter[] = [];
  for (const d of dirs(dir).filter((n) => /^ch\d{2}$/.test(n))) {
    const c = readParsed(path.join(dir, d, "chapter.yaml"), chapterSchema, problems);
    if (!c) continue;
    const conceptsFile = path.join(dir, d, "concepts.md");
    const sections = exists(conceptsFile) ? splitSections(fs.readFileSync(conceptsFile, "utf8")) : [];
    for (const k of c.keywords) {
      if (k.image && !exists(path.join(dir, d, "img", k.image)))
        problems.push(`${rel(dir)}/${d}/chapter.yaml › keywords.${k.id}.image: ${d}/img/${k.image} 파일이 없습니다`);
      for (const h of k.sections ?? [])
        if (!sections.some((s) => s.h === h))
          problems.push(`${rel(dir)}/${d}/chapter.yaml › keywords.${k.id}.sections: concepts.md에 "## ${h}" 제목이 없습니다`);
    }
    for (const v of c.visuals) {
      const where = `${rel(dir)}/${d}/chapter.yaml › visuals.${v.id}`;
      if (v.section && !sections.some((s) => s.h === v.section)) problems.push(`${where}.section: concepts.md에 "## ${v.section}" 제목이 없습니다`);
      const need: [string, string[]][] =
        v.kind === "phase" ? [v.table, v.sublimation, v.fusion].filter((x): x is string => !!x).map((x) => [x, ["T", "P"]] as [string, string[]])
        : v.kind === "piston" ? [[v.table, ["T", "P", "vf", "vg"]]]
        : v.kind === "compressibility" && v.saturated ? [[v.saturated.table, ["T", "P", "vg"]]]
        : [];
      for (const [name, cols] of need) {
        const tb = data[name];
        if (!tb) problems.push(`${where}: data/${name}.yaml이 없습니다`);
        else for (const col of cols) if (!tb.columns.includes(col)) problems.push(`${where}: data/${name}.yaml에 '${col}' 열이 없습니다`);
      }
    }
    chapterData.push({
      ...c,
      slug: d,
      sections,
      questions: questionsByFile.get(d) ?? [],
    });
  }
  chapterData.sort((a, b) => a.no - b.no);
  for (const slug of questionsByFile.keys())
    if (!chapterData.some((c) => c.slug === slug))
      problems.push(`${rel(dir)}/questions/${slug}.yaml: ${slug}/chapter.yaml이 없습니다`);

  const cases: CaseData[] = [];
  for (const f of files(path.join(dir, "cases"), ".yaml")) {
    const c = readParsed(path.join(dir, "cases", f), caseSchema, problems);
    if (c) cases.push(c);
  }

  return {
    ...meta,
    dir: path.basename(dir),
    overviewMd: exists(overviewFile) ? fs.readFileSync(/*turbopackIgnore: true*/ overviewFile, "utf8") : undefined,
    notation: exists(notationFile) ? readParsed(notationFile, notationSchema, problems) : undefined,
    chapterData,
    cases,
    data,
  };
}

/** 모든 모듈을 읽고 스키마·교차 검사를 합니다. 오류는 problems로 돌려줍니다. */
export function loadAll(): { modules: Module[]; problems: string[] } {
  const problems: string[] = [];
  const modules = dirs(CONTENT_DIR)
    .map((d) => loadModule(path.join(CONTENT_DIR, d), problems))
    .filter((m): m is Module => !!m)
    .sort((a, b) => a.order - b.order);
  problems.push(...checkModules(modules));
  return { modules, problems };
}

let cache: Module[] | undefined;
/** 개발 서버에서는 YAML·MD를 고치면 새로고침만으로 반영되도록 매번 다시 읽습니다. */
const useCache = process.env.NODE_ENV === "production";

/** 페이지에서 쓰는 진입점. 콘텐츠에 오류가 있으면 빌드를 멈추고, 개발 서버에서는 오류 화면에 목록을 보여 줍니다. */
export function getModules(): Module[] {
  if (useCache && cache) return cache;
  const { modules, problems } = loadAll();
  if (problems.length) throw new ContentError(problems);
  return (cache = modules);
}

export const getModule = (id: string) => getModules().find((m) => m.id === id);

export const getChapter = (moduleId: string, slug: string) =>
  getModule(moduleId)?.chapterData.find((c) => c.slug === slug);

