import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";

export const metadata: Metadata = {
  title: "Jarvis — Sparkly",
  description: "Assistant éditorial de Sparkly",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className="h-full">
      <body className="h-full flex bg-[#181817] text-slate-100 overflow-hidden">
        <Sidebar />
        <main className="flex-1 min-w-0 overflow-y-auto p-5 md:p-7 lg:p-8">
          {children}
        </main>
      </body>
    </html>
  );
}
