import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ChapterShell from "@/components/ChapterShell";
import KeywordMap from "@/components/KeywordMap";
import NotationBox from "@/components/NotationBox";
import { sub } from "@/components/visual/rich";
import Visual from "@/components/visual/Visual";
import { subHref, subItems } from "@/lib/chapterNav";
import { getModule, getModules } from "@/lib/content/load";
import { block, lead } from "@/lib/ui";
import { chapterView } from "@/lib/view";

type Params = Promise<{ module: string; chapter: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return getModules().flatMap((m) => m.chapterData.map((c) => ({ module: m.id, chapter: c.slug })));
}

async function load(params: Params) {
  const { module: id, chapter } = await params;
  const m = getModule(id);
  const i = m?.chapterData.findIndex((c) => c.slug === chapter) ?? -1;
  if (!m || i < 0) notFound();
  return { m, i, raw: m.chapterData[i] };
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { m, raw } = await load(params);
  return { title: `${raw.no}장 ${raw.title} · ${m.title}` };
}

const html = (s: string) => ({ __html: s });

/** 챕터의 첫 소챕터: 학습목표·요약·키워드 맵과 소챕터 차례. 개념 본문은 소챕터 페이지([sub])에 있습니다. */
export default async function ChapterPage({ params }: { params: Params }) {
  const { m, i, raw } = await load(params);
  const c = chapterView(m, raw);
  const loose = c.visuals.filter((v) => !v.sectionId);
  const subs = subItems(raw).slice(1);
  const role = m.flow?.roles.find((x) => x.chapter === raw.no);

  return (
    <ChapterShell m={m} index={i} sub="">
      <p className={lead} dangerouslySetInnerHTML={html(c.lead)} />
      {role && (
        <dl className="m-0 mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <div className="rounded-xl bg-soft px-4 py-3">
            <dt className="text-sm font-bold text-mute">앞에서 받는 것</dt>
            <dd className="m-0">{sub(role.takes)}</dd>
          </div>
          <div className="rounded-xl bg-soft px-4 py-3">
            <dt className="text-sm font-bold text-mute">다음에 넘기는 것</dt>
            <dd className="m-0">{sub(role.gives)}</dd>
          </div>
        </dl>
      )}
      <NotationBox notation={m.notation} />

      {c.map && c.keywords.length > 0 && (
        <section className="pt-7" id="map">
          <h3>키워드 맵</h3>
          <KeywordMap keywords={c.keywords} map={c.map} />
        </section>
      )}

      {c.objectives.length > 0 && (
        <section className={block} id="objectives">
          <h3>학습목표</h3>
          <ul className="m-0 list-disc pl-5">
            {c.objectives.map((o, j) => (
              <li key={j} className="my-1" dangerouslySetInnerHTML={html(o)} />
            ))}
          </ul>
        </section>
      )}

      {c.summary.length > 0 && (
        <section className={block} id="summary">
          <h3>챕터 요약</h3>
          <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-3 p-0">
            {c.summary.map((s, j) => (
              <li key={j} className="relative rounded-xl bg-soft py-3.5 pr-4 pl-[52px]">
                <span className="absolute top-3 left-4 grid size-[26px] place-items-center rounded-full bg-deep text-sm font-bold text-white" aria-hidden="true">
                  {j + 1}
                </span>
                <span dangerouslySetInnerHTML={html(s)} />
              </li>
            ))}
          </ol>
        </section>
      )}

      {loose.length > 0 && (
        <section className={block} id="visuals">
          <h3>그래프로 보기</h3>
          <div className="grid gap-4">
            {loose.map((v) => (
              <Visual key={v.id} v={v} />
            ))}
          </div>
        </section>
      )}

      <section className={block} id="contents">
        <h3>소챕터</h3>
        <ol className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-2.5 p-0">
          {subs.map((s, j) => (
            <li key={s.slug}>
              <Link href={subHref(m.id, c.slug, s.slug)} className="flex min-h-12 items-center gap-3 rounded-xl border border-line px-3.5 py-2.5 text-ink no-underline hover:border-hot">
                <b className="min-w-[1.4em] text-hot">{j + 1}</b>
                <span>{s.label}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </ChapterShell>
  );
}
