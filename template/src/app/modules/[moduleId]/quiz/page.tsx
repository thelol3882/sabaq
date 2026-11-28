import { notFound } from "next/navigation";
import { modules, getModule } from "@/content/registry";
import { ModuleQuiz } from "@/features/quiz/components/ModuleQuiz";

export function generateStaticParams() {
  return modules.map((m) => ({ moduleId: m.id }));
}

export default async function ModuleQuizPage({ params }: { params: Promise<{ moduleId: string }> }) {
  const { moduleId } = await params;
  const m = getModule(moduleId);
  if (!m) notFound();
  return <ModuleQuiz moduleId={m.id} />;
}
