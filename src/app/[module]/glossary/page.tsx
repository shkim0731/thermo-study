import type { Metadata } from "next";
import Glossary from "@/components/Glossary";
import { moduleFrom, type ModuleParams } from "@/lib/routes";
import { band, empty, lead, mainPad, wrap } from "@/lib/ui";
import { moduleKeywordViews } from "@/lib/view";

export async function generateMetadata({ params }: { params: ModuleParams }): Promise<Metadata> {
  const m = await moduleFrom(params);
  return { title: `용어집 · ${m.title}` };
}

export default async function GlossaryPage({ params }: { params: ModuleParams }) {
  const m = await moduleFrom(params);
  const items = moduleKeywordViews(m).sort((a, b) => a.term.localeCompare(b.term, "ko"));
  return (
    <main className={`${band} ${mainPad}`}>
      <div className={wrap}>
        <h2>용어집</h2>
        <p className={lead}>{m.title} 모듈의 모든 키워드입니다. 한글·영문 용어로 찾을 수 있습니다.</p>
        {items.length ? <Glossary items={items} /> : <p className={`${empty} mt-4`}>아직 등록된 키워드가 없습니다.</p>}
      </div>
    </main>
  );
}
