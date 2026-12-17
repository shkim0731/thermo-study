import type { Metadata } from "next";
import ChapterList from "@/components/ChapterList";
import KeywordMap from "@/components/KeywordMap";
import NotationBox from "@/components/NotationBox";
import ThermoArt from "@/components/ThermoArt";
import { chapterSlug, moduleKeywords } from "@/lib/content/load";
import { md } from "@/lib/markdown";
import { moduleFrom, type ModuleParams } from "@/lib/routes";
import { keywordView } from "@/lib/view";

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
  const keywords = moduleKeywords(m).map(keywordView);

  return (
    <main className="band">
      <div className="wrap">
        <div className="mhome">
          <div>
            <h2>{m.title} 모듈</h2>
            {m.overviewMd ? (
              <div className="prose lead" dangerouslySetInnerHTML={{ __html: md(m.overviewMd) }} />
            ) : (
              <p className="empty">모듈 요약은 준비 중입니다.</p>
            )}
            <NotationBox notation={m.notation} />
          </div>
          {m.id === "thermo" && (
            <div className="art" role="img" aria-label="피스톤-실린더 계: 아래에서 열 Q가 들어오고 피스톤이 밀려 올라가며 일 W를 한다">
              <ThermoArt />
            </div>
          )}
        </div>

        {m.map && (
          <section className="blk">
            <h3>모듈 키워드 맵</h3>
            <KeywordMap keywords={keywords} map={m.map} />
          </section>
        )}

        <section className="blk">
          <h3>챕터</h3>
          <ChapterList module={m.id} items={items} variant="cards" />
        </section>
      </div>
    </main>
  );
}
