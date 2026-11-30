import { notFound } from "next/navigation";
import { modules, getModule } from "@/content/registry";
import { AiQuiz } from "@/features/ai/components/AiQuiz";

export function generateStaticParams() {
  return modules.map((m) => ({ moduleId: m.id }));
}

export default async function AiQuizPage({ params }: { params: Promise<{ moduleId: string }> }) {
  const { moduleId } = await params;
  const m = getModule(moduleId);
  if (!m) notFound();
  return <AiQuiz moduleId={m.id} />;
}
