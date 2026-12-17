import ModuleNav from "@/components/ModuleNav";
import { moduleFrom, moduleParams, type ModuleParams } from "@/lib/routes";
import { band, wrap } from "@/lib/ui";

export const dynamicParams = false;
export const generateStaticParams = moduleParams;

export default async function ModuleLayout({ children, params }: { children: React.ReactNode; params: ModuleParams }) {
  const m = await moduleFrom(params);
  return (
    <>
      <div className={`${band} bg-deep py-[18px] text-white`}>
        <div className={wrap}>
          <p className="m-0 font-bold text-hot-light">{m.en}</p>
          <p className="mt-0.5 mb-1 text-[clamp(26px,3.5vw,34px)] leading-[1.15] font-bold">{m.title}</p>
          <p className="m-0 text-sm text-on-deep">
            {m.textbook} · 범위 {m.chapters.join(", ")}장{m.scopeNote ? ` (${m.scopeNote})` : ""}
          </p>
        </div>
      </div>
      <ModuleNav module={m.id} />
      {children}
    </>
  );
}
