// 챕터 안의 소챕터 목록: 개요(키워드 맵) → 개념 섹션들 → 공식 모음 → 예제 → 개념 문제
import type { Chapter } from "./content/load";

export type SubKind = "overview" | "section" | "formulas" | "examples" | "quiz";
export type SubItem = { slug: string; label: string; kind: SubKind };

export function subItems(c: Chapter): SubItem[] {
  const out: SubItem[] = [{ slug: "", label: "개요 · 키워드 맵", kind: "overview" }];
  for (const s of c.sections) out.push({ slug: s.id, label: s.h, kind: "section" });
  if (c.formulas.length || c.derivations.length) out.push({ slug: "formulas", label: "공식 모음", kind: "formulas" });
  if (c.examples.length) out.push({ slug: "examples", label: "예제", kind: "examples" });
  if (c.questions.some((q) => q.inChapter && (q.type === "ox" || q.type === "mc"))) out.push({ slug: "quiz", label: "개념 문제", kind: "quiz" });
  return out;
}

export const subHref = (module: string, chapter: string, slug: string) => `/${module}/${chapter}${slug ? `/${slug}` : ""}`;
