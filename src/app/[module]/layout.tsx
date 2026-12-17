import ModuleNav from "@/components/ModuleNav";
import { moduleFrom, moduleParams, type ModuleParams } from "@/lib/routes";

export const dynamicParams = false;
export const generateStaticParams = moduleParams;

export default async function ModuleLayout({ children, params }: { children: React.ReactNode; params: ModuleParams }) {
  const m = await moduleFrom(params);
  return (
    <>
      <div className="mhead band">
        <div className="wrap">
          <p className="kicker">{m.en}</p>
          <p className="mtitle">{m.title}</p>
          <p className="msub">
            {m.textbook} · 범위 {m.chapters.join(", ")}장{m.scopeNote ? ` (${m.scopeNote})` : ""}
          </p>
        </div>
      </div>
      <ModuleNav module={m.id} />
      {children}
    </>
  );
}
