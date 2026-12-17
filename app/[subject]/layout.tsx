import { notFound } from "next/navigation";
import { getModule, modules } from "@/content";
import ChapterNav from "@/components/ChapterNav";
import ThermoArt from "@/components/ThermoArt";

export const dynamicParams = false;

export function generateStaticParams() {
  return modules.map((m) => ({ subject: m.id }));
}

export default async function SubjectLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ subject: string }>;
}) {
  const { subject } = await params;
  const mod = getModule(subject);
  if (!mod) notFound();
  const chapters = mod.chapters.map(({ id, no, title, en }) => ({ id, no, title, en }));

  return (
    <>
      <section className="hero band">
        <div className="wrap">
          <div>
            <h1>{mod.title} 모듈</h1>
            <p>{mod.intro}</p>
            <ChapterNav subject={mod.id} chapters={chapters} variant="cards" />
          </div>
          {mod.id === "thermo" && (
            <div className="art" role="img" aria-label="피스톤-실린더 계: 아래에서 열 Q가 들어오고 피스톤이 밀려 올라가며 일 W를 한다">
              <ThermoArt />
            </div>
          )}
        </div>
      </section>
      <ChapterNav subject={mod.id} chapters={chapters} variant="tabs" />
      <main className="band" id="content">
        <div className="wrap">
          {children}
          <p className="src">{mod.source}</p>
        </div>
      </main>
    </>
  );
}
