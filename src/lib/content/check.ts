// 스키마만으로는 잡을 수 없는 교차 검사 (설계서 7절 끝: id 중복, 없는 키워드 id, 범위 밖 챕터, calc 식 계산 가능 여부)
import { evaluate } from "mathjs";
import type { Module } from "./load";
import { checkVars } from "../quiz/vars";
import { paramSteps, plotData } from "../plotData";
import type { KeywordMap } from "./schema";

/** 소챕터 본문의 최대 줄 수(빈 줄 제외). 화면 1~2쪽 분량 */
const SECTION_MAX_LINES = 30;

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
      dupes(c.visuals.map((v) => v.id), `${file} › visuals`, out);
      for (const v of c.visuals) if (v.predict && v.predict.answer >= v.predict.options.length) out.push(`${file} › visuals › ${v.id}: predict.answer가 선택지 범위를 벗어났습니다`);
      // 소챕터(## 섹션) 하나가 한 페이지: 그림이 하나 이상 있어야 하고, 길면 나눕니다
      for (const s of c.sections) {
        const where = `${at(`${c.slug}/concepts.md`)} › ## ${s.h}`;
        if (!c.visuals.some((v) => v.section === s.h)) out.push(`${where}: 이 소챕터에 놓인 그림(visuals의 section)이 없습니다`);
        const lines = s.body.split("\n").filter((l) => l.trim()).length;
        if (lines > SECTION_MAX_LINES) out.push(`${where}: 본문이 ${lines}줄입니다(${SECTION_MAX_LINES}줄 이하). 소챕터를 나누세요`);
      }
      for (const v of c.visuals) {
        const vf = `${file} › visuals.${v.id}`;
        if (v.section && !c.sections.some((s) => s.h === v.section)) out.push(`${vf}: section '${v.section}'이 concepts.md의 ## 제목에 없습니다`);
        if (v.kind !== "plot") continue;
        if (v.x.max <= v.x.min || (v.x.log && v.x.min <= 0)) out.push(`${vf}: x 범위가 맞지 않습니다`);
        else if (v.param && (v.param.max <= v.param.min || paramSteps(v.param).length > 41)) out.push(`${vf}: 슬라이더 단계는 2~41개여야 합니다(step을 키우세요)`);
        else {
          try {
            const d = plotData(v);
            d.frames[d.start].ys.forEach((ys, i) => {
              if (ys.filter((y) => y !== null).length < ys.length / 2) out.push(`${vf}: 곡선 '${v.curves[i].label}'의 식이 대부분 구간에서 계산되지 않습니다`);
            });
            d.frames[d.start].reads.forEach((r, i) => {
              if (r === null) out.push(`${vf}: 읽기 값 '${v.readouts[i].label}'의 식을 계산할 수 없습니다`);
            });
          } catch (e) {
            out.push(`${vf}: 식을 읽을 수 없습니다: ${(e as Error).message}`);
          }
        }
      }
      dupes(c.examples.map((e) => e.id), `${file} › examples`, out);
    }
    if (m.map) out.push(...checkMap(m.map, new Set(kwChapter.keys()), `${at("module.yaml")} › map`));
    if (m.flow) {
      const where = `${at("module.yaml")} › flow`;
      const f = m.flow;
      if (f.chain) {
        const ids = new Set([...f.chain.nodes, ...f.chain.ends].map((x) => x.id));
        for (const st of f.stages) {
          if (!st.on?.length) out.push(`${where} › stages › ${st.id}: 사슬형 그림에서는 on(켤 상자 id)이 필요합니다`);
          for (const o of st.on ?? []) if (!ids.has(o)) out.push(`${where} › stages › ${st.id}: on의 '${o}'가 chain에 없습니다`);
        }
      } else {
        if (!(f.given && f.want && f.waste && f.system && f.sink)) out.push(`${where}: chain이 없으면 given·want·waste·system·sink가 모두 필요합니다`);
        for (const st of f.stages) if (!st.part) out.push(`${where} › stages › ${st.id}: part가 필요합니다`);
      }
      const staged = m.flow.stages.flatMap((s) => s.chapters);
      dupes(staged.map(String), `${where} › stages의 장 번호`, out);
      dupes(m.flow.roles.map((r) => String(r.chapter)), `${where} › roles의 장 번호`, out);
      for (const no of m.chapters) {
        if (!staged.includes(no)) out.push(`${where}: ${no}장이 어느 단계(stages)에도 없습니다`);
        if (!m.flow.roles.some((r) => r.chapter === no)) out.push(`${where}: ${no}장의 역할(roles)이 없습니다`);
      }
      for (const no of staged) if (!m.chapters.includes(no)) out.push(`${where}: ${no}장은 공개 범위(chapters)에 없습니다`);
    }

    // 문제
    const derivations = new Map(m.chapterData.flatMap((c) => c.derivations.map((d) => [d.id, d] as const)));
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
          const allowed = new Set([...Object.keys(q.params ?? {}), "answer"]);
          for (const [field, t] of [["q", q.q], ["explain", q.explain]] as const)
            for (const e of checkVars(t, allowed)) out.push(`${file} › ${field}: ${e}`);
        }
        if (q.type === "derive") {
          const d = derivations.get(q.derivation);
          if (!d) out.push(`${file} › derivation: '${q.derivation}' 유도가 챕터에 없습니다`);
          else if (q.mode === "fill") {
            const i = q.step ? q.step - 1 : d.steps.findLastIndex((st) => st.tex);
            if (!d.steps[i]?.tex) out.push(`${file} › step: 가릴 단계에 tex(수식)가 없습니다`);
          } else if (q.mode === "assume" && !d.steps.some((st) => st.label.includes("가정")))
            out.push(`${file} › mode: assume에는 label이 '가정'인 단계가 있어야 합니다`);
          else if (q.mode === "order" && d.steps.length < 3) out.push(`${file} › mode: order는 단계가 3개 이상이어야 합니다`);
        }
      }
    }

    // 복합형: 모듈 밖 챕터 참조 금지, 앞 단계만 참조
    for (const cs of m.cases) {
      const file = at(`cases/${cs.id}.yaml`);
      for (const n of cs.chapters) if (!scope.has(n)) out.push(`${file} › chapters: ${n}장은 모듈 범위 밖입니다`);
      for (const k of cs.keywords) if (!kwChapter.has(k)) out.push(`${file} › keywords: '${k}'는 이 모듈에 없는 키워드입니다`);
      // 매개변수는 앞 단계에서 정한 것도 이어 쓸 수 있고, 앞 단계 답은 key 이름으로 씁니다.
      const seen: string[] = [];
      const params: Record<string, { min: number; max: number; step: number }> = {};
      for (const s of cs.steps) {
        if (!/^[a-z][a-z0-9]*$/.test(s.key)) out.push(`${file} › ${s.key}.key: 식에서 쓰므로 영문 소문자·숫자만 씁니다(하이픈 없이)`);
        for (const u of s.uses) if (!seen.includes(u)) out.push(`${file} › ${s.key}.uses: '${u}'는 앞 단계 key가 아닙니다`);
        if (s.type === "calc") Object.assign(params, s.params ?? {});
        const allowed = new Set([...Object.keys(params), ...seen, "answer"]);
        for (const [field, t] of [["q", s.q], ["explain", s.explain]] as const)
          for (const e of checkVars(t, allowed)) out.push(`${file} › ${s.key}.${field}: ${e}`);
        if (s.type === "calc") {
          const scopeVars = Object.fromEntries(seen.map((k) => [k, 1]));
          const err = checkCalc(s.answer, params, scopeVars);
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
    nodes.add(n.k);
  }
  for (const n of map.nodes)
    for (const m of map.nodes)
      if (n.k < m.k && n.row === m.row && Math.abs(n.col - m.col) < 0.9) out.push(`${where}.nodes: '${n.k}'와 '${m.k}'가 같은 자리(row ${n.row})에서 겹칩니다`);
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
