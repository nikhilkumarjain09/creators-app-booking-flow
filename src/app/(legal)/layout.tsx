import Link from "next/link";
import { LogoMark } from "@/components/landing";

const LINKS = [
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/help", label: "Help centre" },
];

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="sticky top-0 z-10 border-b border-line bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1080px] items-center justify-between px-8">
          <Link href="/" className="flex items-center gap-2.5" aria-label="Creators.app home">
            <LogoMark size={26} />
            <span className="text-[16px] font-semibold tracking-[-0.01em] text-ink">Creators.app</span>
          </Link>
          <nav className="flex items-center gap-6">
            {LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="text-[14px] text-muted transition-colors hover:text-ink">
                {l.label}
              </Link>
            ))}
            <Link
              href="/login"
              className="inline-flex h-9 items-center rounded-[10px] bg-ink px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-ink-2"
            >
              Join as creator
            </Link>
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-line">
        <div className="mx-auto flex h-16 max-w-[1080px] items-center justify-between px-8 text-[13px] text-muted">
          <span className="flex items-center gap-2">
            <LogoMark size={18} /> © 2026 Creators.app · Demo product
          </span>
          <Link href="/" className="transition-colors hover:text-ink">
            Back to home
          </Link>
        </div>
      </footer>
    </div>
  );
}
