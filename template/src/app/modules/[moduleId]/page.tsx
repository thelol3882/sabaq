import { notFound } from "next/navigation";
import { modules, getModule } from "@/content/registry";
import { LessonView } from "@/features/lesson/components/LessonView";
import { StubNotice } from "@/features/lesson/components/StubNotice";

export function generateStaticParams() {
  return modules.map((m) => ({ moduleId: m.id }));
}

export default async function ModulePage({ params }: { params: Promise<{ moduleId: string }> }) {
  const { moduleId } = await params;
  const m = getModule(moduleId);
  if (!m) notFound();
  return m.status === "ready" ? <LessonView moduleId={m.id} /> : <StubNotice title={m.title} order={m.order} />;
}
