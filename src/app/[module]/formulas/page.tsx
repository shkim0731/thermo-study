import type { Metadata } from "next";
import Link from "next/link";
import { tex } from "@/lib/markdown";
import { moduleFrom, type ModuleParams } from "@/lib/routes";

export async function generateMetadata({ params }: { params: ModuleParams }): Promise<Metadata> {
  const m = await moduleFrom(params);
  return { title: `공식 카드 · ${m.title}` };
}

/** 공식 카드: 챕터 데이터의 formulas를 장 순서로 모아 보여 줍니다. */
export default async function FormulasPage({ params }: { params: ModuleParams }) {
  const m = await moduleFrom(params);
  const groups = m.chapterData.filter((c) => c.formulas.length > 0);
  return (
    <main className="band">
      <div className="wrap">
        <h2>공식 카드</h2>
        <p className="lead">챕터별 핵심식과 적용 조건을 한 장으로 모았습니다.</p>
        {groups.length === 0 && <p className="empty">아직 등록된 공식이 없습니다. 챕터 데이터에 formulas를 추가하면 여기에 모입니다.</p>}
        {groups.map((c) => (
          <section key={c.no} className="blk">
            <h3>
              <Link href={`/${m.id}/${c.slug}`}>
                {c.no}장 {c.title}
              </Link>
            </h3>
            <div className="fcards">
              {c.formulas.map((f) => (
                <div key={f.name} className="fcard">
                  <p className="fname">{f.name}</p>
                  <div dangerouslySetInnerHTML={{ __html: tex(f.tex, true) }} />
                  <p className="hint">적용 조건: {f.when}</p>
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
