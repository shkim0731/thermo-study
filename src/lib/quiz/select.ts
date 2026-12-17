// 출제 조건(주소 쿼리)과 문항 고르기. 예: ?ch=1,2&type=ox,mc&n=10&d=1,2&seed=k3x9a
import { randInt, shuffle, type Rng } from "./rng";
import { Q_TYPES, type Bank, type BankItem, type QType } from "./types";

export type Filter = { ch: number[]; type: QType[]; n: number; d: number[]; seed?: string };

export const N_CHOICES = [5, 10, 15, 20];

const list = (v: string | null) => (v ? v.split(",").map((s) => s.trim()).filter(Boolean) : []);

/** 쿼리 → 조건. 비었거나 잘못된 값은 기본값(모든 장·모든 유형·10문항·난이도 전체) */
export function parseFilter(sp: URLSearchParams, bank: Bank): Filter {
  const chs = bank.chapters.map((c) => c.no);
  const ch = list(sp.get("ch")).map(Number).filter((n) => chs.includes(n));
  const type = list(sp.get("type")).filter((t): t is QType => (Q_TYPES as string[]).includes(t));
  const d = list(sp.get("d")).map(Number).filter((n) => [1, 2, 3].includes(n));
  const n = Number(sp.get("n"));
  return {
    ch: ch.length ? ch : chs,
    type: type.length ? type : [...Q_TYPES],
    n: Number.isInteger(n) && n > 0 && n <= 50 ? n : 10,
    d,
    seed: sp.get("seed") ?? undefined,
  };
}

export function filterQuery(f: Filter): string {
  const p = new URLSearchParams();
  p.set("ch", f.ch.join(","));
  p.set("type", f.type.join(","));
  p.set("n", String(f.n));
  if (f.d.length) p.set("d", f.d.join(","));
  if (f.seed) p.set("seed", f.seed);
  return p.toString().replace(/%2C/g, ",");
}

/** 조건에 맞는 문항. 키워드맵 빈칸은 난이도 1로 봅니다. */
export const pool = (bank: Bank, f: Filter) =>
  bank.items.filter(
    (it) => it.chapters.some((c) => f.ch.includes(c)) && f.type.includes(it.type) && (f.d.length === 0 || f.d.includes(it.difficulty)),
  );

const typeRank = (t: QType) => Q_TYPES.indexOf(t);

/** 선택형: n개 무작위, 챕터 순서(같은 장이면 유형 순서)로 정렬 */
export function pickSet(items: BankItem[], n: number, r: Rng): BankItem[] {
  return shuffle(r, items)
    .slice(0, n)
    .sort((a, b) => Math.min(...a.chapters) - Math.min(...b.chapters) || typeRank(a.type) - typeRank(b.type));
}

/** 랜덤형: 아직 안 본 문항 중 유형을 먼저 고르게(균등) 뽑고, 그 유형 안에서 하나 */
export function pickRandom(items: BankItem[], seen: Set<string>, r: Rng): BankItem | undefined {
  const left = items.filter((it) => !seen.has(it.id));
  if (!left.length) return undefined;
  const types = [...new Set(left.map((it) => it.type))];
  const t = types[randInt(r, types.length)];
  const ofType = left.filter((it) => it.type === t);
  return ofType[randInt(r, ofType.length)];
}
