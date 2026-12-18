import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ChapterShell from "@/components/ChapterShell";
import CheckQuestions from "@/components/CheckQuestions";
import Derivation from "@/components/Derivation";
import FormulaCards from "@/components/FormulaCards";
import Visual from "@/components/visual/Visual";
import { subItems } from "@/lib/chapterNav";
import { getModule, getModules } from "@/lib/content/load";
import { card, hint } from "@/lib/ui";
import { chapterView } from "@/lib/view";

type Params = Promise<{ module: string; chapter: string; sub: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return getModules().flatMap((m) =>
    m.chapterData.flatMap((c) =>
      subItems(c)
        .filter((s) => s.slug)
        .map((s) => ({ module: m.id, chapter: c.slug, sub: s.slug })),
    ),
  );
}

async function load(params: Params) {
  const { module: id, chapter, sub } = await params;
  const m = getModule(id);
  const i = m?.chapterData.findIndex((c) => c.slug === chapter) ?? -1;
  if (!m || i < 0) notFound();
  const raw = m.chapterData[i];
  const item = subItems(raw).find((s) => s.slug === sub && s.slug);
  if (!item) notFound();
  return { m, i, raw, item };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { m, raw, item } = await load(params);
  return { title: `${item.label} · ${raw.no}장 ${raw.title} · ${m.title}` };
}

const html = (s: string) => ({ __html: s });
const h3 = "mt-8 mb-3 text-[20px]";

/** 소챕터 한 페이지: 개념 섹션(그림 + 본문), 공식 모음, 예제, 개념 문제 가운데 하나 */
export default async function SubPage({ params }: { params: Params }) {
  const { m, i, raw, item } = await load(params);
  const c = chapterView(m, raw);
  const section = c.sections.find((s) => s.id === item.slug);
  const all = section ? c.visuals.filter((v) => v.sectionId === section.id) : [];
  const top = all.filter((v) => v.light);
  const below = all.filter((v) => !v.light);

  return (
    <ChapterShell m={m} index={i} sub={item.slug}>
      {section && (
        <>
          {top.length > 0 && (
            <div className="mb-5 grid gap-4">
              {top.map((v) => (
                <Visual key={v.id} v={v} />
              ))}
            </div>
          )}
          <div className="prose" dangerouslySetInnerHTML={html(section.body)} />
          {below.length > 0 && (
            <div className="mt-5 grid gap-4">
              {below.map((v) => (
                <Visual key={v.id} v={v} />
              ))}
            </div>
          )}
        </>
      )}

      {item.kind === "formulas" && (
        <>
          {c.formulas.length > 0 && <FormulaCards items={c.formulas} />}
          <p className={`${hint} mt-2.5`}>
            모든 장의 공식은 <Link href={`/${m.id}/formulas`}>공식 카드</Link>에 모여 있습니다.
          </p>
          {c.derivations.length > 0 && (
            <>
              <h3 className={h3}>관련식 유도</h3>
              <div className="grid gap-3">
                {c.derivations.map((d) => (
                  <Derivation key={d.id} d={d} />
                ))}
              </div>
            </>
          )}
        </>
      )}

      {item.kind === "examples" &&
        c.examples.map((e, j) => (
          <div key={e.id} className={`${card} mb-3 px-[18px] py-4`}>
            <p className="mt-0 mb-1.5 font-bold">
              예제 {c.no}-{j + 1} <span className={`${hint} ml-1.5 font-normal`}>{e.source}</span>
            </p>
            <div className="prose" dangerouslySetInnerHTML={html(e.question)} />
            <details className="mt-2">
              <summary className="cursor-pointer font-medium">풀이 보기</summary>
              <div className="prose" dangerouslySetInnerHTML={html(e.solution)} />
            </details>
            <p className="mt-2.5 mb-0">
              <b>답</b> <span dangerouslySetInnerHTML={html(e.answer)} />
            </p>
          </div>
        ))}

      {item.kind === "quiz" && (
        <>
          <CheckQuestions storageKey={`${m.id}/${c.slug}`} questions={c.questions} />
          <p className={`${hint} mt-4`}>
            계산·유도·빈칸 문제는 <Link href={`/${m.id}/test`}>테스트</Link>에서 풉니다.
          </p>
        </>
      )}
    </ChapterShell>
  );
}
