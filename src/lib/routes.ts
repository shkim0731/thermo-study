import { notFound } from "next/navigation";
import { getModule, getModules } from "./content/load";

/** 모든 모듈 경로 (generateStaticParams용) */
export const moduleParams = () => getModules().map((m) => ({ module: m.id }));

export type ModuleParams = Promise<{ module: string }>;

/** params에서 모듈을 찾고, 없으면 404 */
export async function moduleFrom(params: ModuleParams) {
  const { module: id } = await params;
  const m = getModule(id);
  if (!m) notFound();
  return m;
}
