import type { Metadata } from "next";
import Link from "next/link";
import ChapterList from "@/components/ChapterList";
import CourseFlow, { LegendMark } from "@/components/CourseFlow";
import KeywordMap from "@/components/KeywordMap";
import NotationBox from "@/components/NotationBox";
import ThermoArt from "@/components/ThermoArt";
import { chapterSlug } from "@/lib/content/load";
import { md } from "@/lib/markdown";
import { moduleFrom, type ModuleParams } from "@/lib/routes";
import { band, block, empty, mainPad, wrap } from "@/lib/ui";
import { mapView, moduleKeywordViews } from "@/lib/view";

export async function generateMetadata({ params }: { params: ModuleParams }): Promise<Metadata> {
  const m = await moduleFrom(params);
  return { title: m.title };
}

/** 모듈 홈: 모듈 요약, 모듈 키워드 맵, 챕터 목록 (설계서 3절) */
export default async function ModuleHome({ params }: { params: ModuleParams }) {
  const m = await moduleFrom(params);
  const items = m.chapters.map((no) => {
    const c = m.chapterData.find((x) => x.no === no);
    return { no, slug: chapterSlug(no), title: c?.title };
  });
  const keywords = moduleKeywordViews(m);

  return (
    <main className={`${band} ${mainPad}`}>
      <div className={wrap}>
        <div className="grid grid-cols-1 items-center gap-[clamp(20px,4vw,56px)] md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <div>
            <h2>{m.title} 모듈</h2>
            {m.overviewMd ? (
              <div className="prose max-w-[46em] text-lg text-mute" dangerouslySetInnerHTML={{ __html: md(m.overviewMd) }} />
            ) : (
              <p className={empty}>모듈 요약은 준비 중입니다.</p>
            )}
            <NotationBox notation={m.notation} />
          </div>
          {m.id === "thermo" && (
            <div
              className="max-w-[440px] rounded-2xl bg-deep p-3"
              role="img"
              aria-label="피스톤-실린더 계: 아래에서 열 Q가 들어오고 피스톤이 밀려 올라가며 일 W를 한다"
            >
              <ThermoArt />
            </div>
          )}
        </div>

        {m.flow && (
          <section className={block} id="flow">
            <p className="m-0 font-bold text-hot">이 과목의 큰 그림</p>
            <h3 className="mb-2 text-[clamp(24px,3.2vw,32px)]">{m.flow.headline}</h3>
            <p className="m-0 max-w-[46em] text-mute">{m.flow.tagline}</p>
            <div className="mt-5 grid justify-items-center rounded-2xl border border-line bg-soft/60 p-[clamp(12px,2.5vw,28px)]">
              <CourseFlow flow={m.flow} />
            </div>
            <ol className="m-0 mt-4 grid list-none grid-cols-[repeat(auto-fit,minmax(230px,1fr))] gap-3 p-0">
              {m.flow.stages.map((s, i) => (
                <li key={s.id} className="rounded-2xl border border-line p-4">
                  <p className="m-0 flex items-center gap-2 text-lg font-bold">
                    <span className="grid size-[26px] flex-none place-items-center rounded-full bg-deep text-sm text-white" aria-hidden="true">
                      {i + 1}
                    </span>
                    {s.title}
                  </p>
                  <p className="mt-1.5 mb-3 text-[15px] text-mute">{s.question}</p>
                  <ul className="m-0 grid list-none gap-1 p-0 text-[15px]">
                    {s.chapters.map((no) => {
                      const c = m.chapterData.find((x) => x.no === no);
                      return (
                        <li key={no}>
                          {c ? (
                            <Link href={`/${m.id}/${chapterSlug(no)}`} className="flex gap-2 rounded-lg px-2 py-1 text-ink no-underline hover:bg-soft">
                              <b className="min-w-[1.4em] text-hot">{no}</b>
                              <span>{c.title}</span>
                            </Link>
                          ) : (
                            <span className="flex gap-2 px-2 py-1 text-mute">
                              <b className="min-w-[1.4em]">{no}</b>준비 중
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </li>
              ))}
            </ol>
            {m.flow.legend && (
              <div className="mt-4 rounded-2xl border border-line p-4">
                <p className="m-0 mb-2 font-bold">그림 읽는 법</p>
                <ul className="m-0 flex list-none flex-wrap gap-x-6 gap-y-2 p-0 text-[15px]">
                  {m.flow.legend.map((g) => (
                    <li key={g.mark} className="flex items-center gap-2">
                      <LegendMark mark={g.mark} />
                      <span>
                        <b>{g.label}</b> <span className="text-mute">{g.note}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        {m.map && (
          <section className={block}>
            <h3>모듈 키워드 맵</h3>
            <KeywordMap keywords={keywords} map={mapView(m.map)} scope="module" />
          </section>
        )}

        <section className={block}>
          <h3>챕터</h3>
          <ChapterList module={m.id} items={items} variant="cards" />
        </section>
      </div>
    </main>
  );
}
