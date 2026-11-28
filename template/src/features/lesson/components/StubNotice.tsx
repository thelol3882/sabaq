import { Card } from "@/shared/ui/Card";

export function StubNotice({ title, order }: { title: string; order: number }) {
  return (
    <Card className="px-8 py-10">
      <p className="text-sm font-medium text-brand-strong">Module {order}</p>
      <h1 className="mt-1 text-[28px] font-semibold text-ink">{title}</h1>
      <p className="mt-2 text-ink-soft">This module is still being written.</p>
    </Card>
  );
}
