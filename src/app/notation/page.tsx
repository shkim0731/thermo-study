import type { Metadata } from "next";
import { NotationTable } from "@/components/NotationBox";
import { getModules } from "@/lib/content/load";
import { band, block, empty, lead, mainPad, wrap } from "@/lib/ui";

export const metadata: Metadata = { title: "표기 규칙" };

export default function NotationPage() {
  const modules = getModules();
  return (
    <main className={`${band} ${mainPad}`}>
      <div className={wrap}>
        <h2>표기 규칙</h2>
        <p className={lead}>
          기호는 모듈마다 그 과목 강의노트를 따르며, 모듈 사이에 억지로 통일하지 않습니다. 같은 글자라도 모듈마다 뜻이
          다를 수 있습니다.
        </p>
        {modules.map((m) => (
          <section key={m.id} className={block}>
            <h3>
              {m.title} <small className="text-sm font-normal text-mute">{m.en}</small>
            </h3>
            {m.notation && m.notation.symbols.length ? (
              <NotationTable notation={m.notation} />
            ) : (
              <p className={empty}>강의노트 확인 후 기호표를 추가할 예정입니다.</p>
            )}
          </section>
        ))}
      </div>
    </main>
  );
}
