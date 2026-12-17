// 스키마만으로는 잡을 수 없는 교차 검사 (설계서 7절 끝: id 중복, 없는 키워드 id, 범위 밖 챕터, calc 식 계산 가능 여부)
import { evaluate } from "mathjs";
import type { Module } from "./load";
import type { KeywordMap } from "./schema";

export function checkModules(modules: Module[]): string[] {
  const out: string[] = [];
  const moduleIds = new Set<string>();

  for (const m of modules) {
    const at = (s: string) => `content/${m.dir}/${s}`;
    if (m.id !== m.dir) out.push(`${at("module.yaml")} › id: 폴더 이름(${m.dir})과 같아야 합니다 (지금 ${m.id})`);
    if (moduleIds.has(m.id)) out.push(`${at("module.yaml")} › id: 모듈 id ${m.id}가 중복됩니다`);
    moduleIds.add(m.id);

    const scope = new Set(m.chapters);
    if (scope.size !== m.chapters.length) out.push(`${at("module.yaml")} › chapters: 장 번호가 중복됩니다`);

    // 키워드 id는 모듈 안에서 유일
    const kwChapter = new Map<string, number>();
    for (const c of m.chapterData) {
      const file = at(`${c.slug}/chapter.yaml`);
      if (`ch${String(c.no).padStart(2, "0")}` !== c.slug) out.push(`${file} › no: 폴더 이름(${c.slug})과 장 번호(${c.no})가 다릅니다`);
      if (!scope.has(c.no)) out.push(`${file} › no: ${c.no}장이 module.yaml의 chapters에 없습니다`);
      for (const k of c.keywords) {
        const prev = kwChapter.get(k.id);
        if (prev !== undefined) out.push(`${file} › keywords: '${k.id}'가 ${prev}장에도 있습니다 (모듈 안에서 유일해야 함)`);
        else kwChapter.set(k.id, c.no);
      }
      if (c.map) out.push(...checkMap(c.map, new Set(c.keywords.map((k) => k.id)), `${file} › map`));
      dupes(c.derivations.map((d) => d.id), `${file} › derivations`, out);
      dupes(c.examples.map((e) => e.id), `${file} › examples`, out);
    }
    if (m.map) out.push(...checkMap(m.map, new Set(kwChapter.keys()), `${at("module.yaml")} › map`));

    // 문제
    const derivations = new Set(m.chapterData.flatMap((c) => c.derivations.map((d) => d.id)));
    const qids = new Set<string>();
    for (const c of m.chapterData) {
      for (const q of c.questions) {
        const file = at(`questions/${c.slug}.yaml`) + ` › ${q.id}`;
        if (!q.id.startsWith(`${m.id}-`)) out.push(`${file}: id가 모듈 id(${m.id})로 시작해야 합니다`);
        if (!q.id.includes(`-${q.type}-`)) out.push(`${file}: id의 유형과 type(${q.type})이 다릅니다`);
        if (qids.has(q.id)) out.push(`${file}: id가 중복됩니다`);
        qids.add(q.id);
        if (!q.chapters.includes(c.no)) out.push(`${file} › chapters: 이 파일의 장(${c.no})이 들어 있어야 합니다`);
        for (const n of q.chapters) if (!scope.has(n)) out.push(`${file} › chapters: ${n}장은 모듈 범위 밖입니다`);
        for (const k of q.keywords) if (!kwChapter.has(k)) out.push(`${file} › keywords: '${k}'는 이 모듈에 없는 키워드입니다`);
        if (q.type === "calc") {
          const err = checkCalc(q.answer, q.params);
          if (err) out.push(`${file} › answer: ${err}`);
        }
        if (q.type === "derive" && !derivations.has(q.derivation)) out.push(`${file} › derivation: '${q.derivation}' 유도가 챕터에 없습니다`);
      }
    }

    // 복합형: 모듈 밖 챕터 참조 금지, 앞 단계만 참조
    for (const cs of m.cases) {
      const file = at(`cases/${cs.id}.yaml`);
      for (const n of cs.chapters) if (!scope.has(n)) out.push(`${file} › chapters: ${n}장은 모듈 범위 밖입니다`);
      for (const k of cs.keywords) if (!kwChapter.has(k)) out.push(`${file} › keywords: '${k}'는 이 모듈에 없는 키워드입니다`);
      const seen: string[] = [];
      for (const s of cs.steps) {
        for (const u of s.uses) if (!seen.includes(u)) out.push(`${file} › ${s.key}.uses: '${u}'는 앞 단계 key가 아닙니다`);
        if (s.type === "calc") {
          const scopeVars = Object.fromEntries(seen.map((k) => [k, 1]));
          const err = checkCalc(s.answer, s.params, scopeVars);
          if (err) out.push(`${file} › ${s.key}.answer: ${err}`);
        }
        seen.push(s.key);
      }
    }
  }
  return out;
}

function dupes(ids: string[], where: string, out: string[]) {
  const seen = new Set<string>();
  for (const i of ids) {
    if (seen.has(i)) out.push(`${where}: id '${i}'가 중복됩니다`);
    seen.add(i);
  }
}

function checkMap(map: KeywordMap, keywords: Set<string>, where: string): string[] {
  const out: string[] = [];
  const nodes = new Set<string>();
  for (const n of map.nodes) {
    if (!keywords.has(n.k)) out.push(`${where}.nodes: '${n.k}'는 키워드에 없습니다`);
    if (nodes.has(n.k)) out.push(`${where}.nodes: '${n.k}'가 중복됩니다`);
    if ((n.x === undefined) !== (n.y === undefined)) out.push(`${where}.nodes: '${n.k}'는 x와 y를 함께 적어야 합니다`);
    nodes.add(n.k);
  }
  for (const [a, b] of map.edges)
    for (const k of [a, b]) if (!nodes.has(k)) out.push(`${where}.edges: '${k}'는 맵 노드에 없습니다 (${a} → ${b})`);
  return out;
}

/** 매개변수 중간값으로 식을 계산해 유한한 숫자가 나오는지 확인합니다. */
function checkCalc(
  answer: number | string,
  params: Record<string, { min: number; max: number; step: number }> | undefined,
  extra: Record<string, number> = {},
): string | undefined {
  if (typeof answer === "number") return undefined;
  const scope: Record<string, number> = { ...extra };
  for (const [k, p] of Object.entries(params ?? {})) scope[k] = p.min + Math.floor((p.max - p.min) / p.step / 2) * p.step;
  try {
    const v = evaluate(answer, scope);
    if (typeof v !== "number" || !Number.isFinite(v)) return `식 '${answer}'의 계산 결과가 숫자가 아닙니다`;
  } catch (e) {
    return `식 '${answer}'를 계산할 수 없습니다: ${(e as Error).message}`;
  }
  return undefined;
}
