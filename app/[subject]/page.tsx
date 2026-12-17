import { notFound, redirect } from "next/navigation";
import { getModule } from "@/content";

// /thermo → 첫 챕터로 이동
export default async function SubjectIndex({ params }: { params: Promise<{ subject: string }> }) {
  const { subject } = await params;
  const first = getModule(subject)?.chapters[0];
  if (!first) notFound();
  redirect(`/${subject}/${first.id}`);
}
