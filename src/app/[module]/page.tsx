import type { Metadata } from "next";
import ChapterList from "@/components/ChapterList";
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
