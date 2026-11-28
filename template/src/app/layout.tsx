import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/features/navigation/components/Sidebar";
import { course } from "@/course.config";

export const metadata: Metadata = {
  title: `${course.code} · ${course.title}`,
  description: course.description,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="flex min-h-screen">
          <Sidebar />
          <main className="min-w-0 flex-1 px-14 py-12">
            <div className="mx-auto max-w-[1080px]">{children}</div>
          </main>
        </div>
      </body>
    </html>
  );
}
