// 출제 한 번 = 인스턴스: 선지 순서, 계산 변형, 빈칸 위치처럼 매번 달라지는 부분을 정합니다. 채점도 여기서 합니다.
import { randInt, shuffle, type Rng } from "./rng";
import type { BankItem, Variant } from "./types";

export type Instance = {
  item: BankItem;
  /** mc: 선지 표시 순서 · derive(order): 단계 표시 순서 · derive(fill·assume): 선지 표시 순서 (원래 번호의 배열) */
  order?: number[];
  /** calc: 이번에 쓸 매개변수 변형 */
  variant?: Variant;
  /** blank: 가린 노드 id(표시 순서 = (가), (나) …) */
  hidden?: string[];
  /** blank: 단어 은행 */
  bank?: string[];
};

/** ox: boolean · mc/choice: 표시 번호 · calc: 입력 문자열 · order: 원래 단계 번호 배열 · blank: 노드 id → 용어 */
export type Response = boolean | number | string | number[] | Record<string, string> | undefined;

export const BLANK_LABEL = ["(가)", "(나)", "(다)", "(라)"];

const range = (n: number) => Array.from({ length: n }, (_, i) => i);

function notIdentity(r: Rng, n: number) {
  let o = shuffle(r, range(n));
  for (let t = 0; t < 5 && o.every((v, i) => v === i); t++) o = shuffle(r, range(n));
  return o;
}

export function instantiate(item: BankItem, r: Rng): Instance {
  switch (item.type) {
    case "ox":
      return { item };
    case "mc":
      return { item, order: shuffle(r, range(item.options.length)) };
    case "calc":
      return { item, variant: item.variants[randInt(r, item.variants.length)] };
    case "derive":
      return { item, order: item.mode === "order" ? notIdentity(r, item.steps.length) : shuffle(r, range(item.choices!.length)) };
    case "blank": {
      const ids = item.map.nodes.map((n) => n.k);
      const count = Math.max(2, Math.min(4, Math.floor(ids.length / 3)));
      const pick = new Set(shuffle(r, ids).slice(0, count));
      const hidden = ids.filter((k) => pick.has(k));
      const bank = shuffle(r, [...hidden.map((k) => item.terms[k].term), ...item.others.slice(0, 2)]);
      return { item, hidden, bank };
    }
  }
}

/** 처음 응답: 순서 맞추기는 섞인 순서에서 시작 */
export const initialResponse = (inst: Instance): Response =>
  inst.item.type === "derive" && inst.item.mode === "order" ? [...inst.order!] : undefined;

/** 입력 숫자 해석: 쉼표·유니코드 빼기·×10^ 표기 허용 */
export function parseNumber(s: string): number {
  const t = s.trim().replace(/,/g, "").replace(/−/g, "-").replace(/\s*[×x*]\s*10\s*\^\s*/i, "e");
  return t === "" ? NaN : Number(t);
}

/** 답을 다 골랐는지(제출 버튼 활성화용) */
export function isAnswered(inst: Instance, res: Response): boolean {
  const it = inst.item;
  if (it.type === "blank") return !!res && inst.hidden!.every((k) => (res as Record<string, string>)[k]);
  if (it.type === "calc") return typeof res === "string" && !Number.isNaN(parseNumber(res));
  if (it.type === "derive" && it.mode === "order") return true;
  return res !== undefined;
}

/** 계산형 채점: 상대오차 ≤ tol (정답이 0이면 절대오차) */
export const withinTol = (x: number, a: number, tol: number) => (a === 0 ? Math.abs(x) <= tol : Math.abs(x - a) / Math.abs(a) <= tol);

export type Grade = { ok: boolean; parts?: boolean[] };

export function grade(inst: Instance, res: Response): Grade {
  const it = inst.item;
  switch (it.type) {
    case "ox":
      return { ok: res === it.answer };
    case "mc":
      return { ok: typeof res === "number" && inst.order![res] === it.answer };
    case "calc":
      return { ok: typeof res === "string" && withinTol(parseNumber(res), inst.variant!.answer, it.tol) };
    case "derive":
      if (it.mode === "order") {
        const o = res as number[];
        const parts = o.map((v, i) => v === i);
        return { ok: parts.every(Boolean), parts };
      }
      return { ok: typeof res === "number" && inst.order![res] === 0 };
    case "blank": {
      const r = (res ?? {}) as Record<string, string>;
      const parts = inst.hidden!.map((k) => r[k] === it.terms[k].term);
      return { ok: parts.every(Boolean), parts };
    }
  }
}
