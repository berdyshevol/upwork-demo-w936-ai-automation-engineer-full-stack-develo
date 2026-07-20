import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "LeadFlow — Multi-Agent Lead Triage",
  description: "A Claude-powered, multi-agent pipeline that researches, scores, and routes inbound leads.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <header className="border-b border-panel-border">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
            <Link href="/" className="text-lg font-semibold tracking-tight">
              LeadFlow
            </Link>
            <Link
              href="/settings"
              data-testid="settings-link"
              className="rounded-md border border-panel-border px-3 py-1.5 text-sm text-foreground/80 hover:border-foreground/40 hover:text-foreground"
            >
              Settings
            </Link>
          </div>
        </header>
        <div className="mx-auto max-w-5xl px-6 py-8">{children}</div>
      </body>
    </html>
  );
}
