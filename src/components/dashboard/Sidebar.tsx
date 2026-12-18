"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  ChartNoAxesColumnIncreasing,
  ChevronRight,
  ChevronsUpDown,
  Globe,
  Handshake,
  House,
  Images,
  LogOut,
  MessageCircleMore,
  WalletMinimal,
  Zap,
} from "lucide-react";
import { Avatar, Button, Modal, cn } from "@/components/ui";
import { useAppState } from "@/lib/store";
import { signOut } from "@/lib/auth-api";
import { LogoMark } from "@/components/landing";
import { useDashboard } from "./DashboardContext";

/** Figma "Bookings" icon: calendar with the date "12" on it */
function CalendarDate({ className, strokeWidth = 2 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <rect x="3" y="4.5" width="18" height="16.5" rx="2.5" />
      <path d="M3 9.5h18M8 2.75v3.5M16 2.75v3.5" />
      <text x="12" y="18.6" textAnchor="middle" fontSize="7.4" fontWeight="600" fill="currentColor" stroke="none" fontFamily="inherit">12</text>
    </svg>
  );
}

type NavItem = { href: string; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }>; badge?: number };

const SECTIONS: { label: string; items: NavItem[] }[] = [
  {
    label: "Overview",
    items: [
      { href: "/home", label: "Home", icon: House },
      { href: "/bookings", label: "Bookings", icon: CalendarDate },
      { href: "/messages", label: "Messages", icon: MessageCircleMore },
      { href: "/analytics", label: "Analytics", icon: ChartNoAxesColumnIncreasing },
    ],
  },
  {
    label: "Main",
    items: [
      { href: "/brands", label: "Brands & Work", icon: Handshake, badge: 3 },
      { href: "/dm-automation", label: "DM Automation", icon: Zap },
      { href: "/scheduling", label: "Scheduling Posts", icon: Images },
    ],
  },
  {
    label: "More",
    items: [
      { href: "/wallet", label: "Wallet & Earnings", icon: WalletMinimal },
      { href: "/learn", label: "Learn & Earn", icon: BookOpen },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const { navigate } = useDashboard();
  const profile = useAppState((s) => s.profile);
  const fullName = `${profile.firstName} ${profile.lastName}`.trim() || "Creator";

  return (
    <aside className="sticky top-0 flex h-screen w-[232px] shrink-0 flex-col border-r border-line bg-[#f5f6f9] px-4 pb-5 pt-6 min-[1280px]:w-[272px] min-[1280px]:px-5">
      <button onClick={() => navigate("/home")} className="flex items-center gap-2.5 px-1 cursor-pointer">
        <LogoMark size={24} />
        <span className="text-[16px] font-semibold tracking-[-0.01em] text-ink">Creators.app</span>
      </button>

      <p className="mt-7 px-1 text-[11px] font-medium uppercase tracking-[0.06em] text-subtle">Your website</p>
      <button
        onClick={() => navigate("/onboarding/website")}
        className="mt-2.5 flex h-[52px] items-center gap-2.5 rounded-[10px] border border-line bg-white px-3 text-left shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-[#d4d4d8] cursor-pointer"
      >
        <Avatar name={fullName} src={profile.avatar} size={28} dark />
        <span className="min-w-0 flex-1 truncate text-[13px] text-ink-2">creators.app/{profile.username}</span>
        <ChevronRight className="size-4 text-subtle" />
      </button>

      <nav className="mt-2 flex-1 overflow-y-auto">
        {SECTIONS.map((s) => (
          <div key={s.label} className="mt-5">
            <p className="mb-1.5 px-1 text-[11px] font-medium uppercase tracking-[0.06em] text-[#6c6c77]">{s.label}</p>
            <ul className="space-y-0.5">
              {s.items.map((it) => {
                const active = pathname === it.href || pathname.startsWith(it.href + "/");
                const Icon = it.icon;
                return (
                  <li key={it.href}>
                    <button
                      onClick={() => navigate(it.href)}
                      className={cn(
                        "flex h-10 w-full items-center gap-2.5 rounded-[9px] px-2.5 text-[14px] transition-colors cursor-pointer",
                        active
                          ? "border border-line bg-white text-[#353241] shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
                          : "border border-transparent text-[#353241] hover:bg-[#ececf1]",
                      )}
                    >
                      <Icon className="size-4 shrink-0 text-[#5f5f69]" strokeWidth={1.75} />
                      <span className="flex-1 text-left">{it.label}</span>
                      {it.badge && (
                        <span className="grid size-[18px] place-items-center rounded-full bg-danger text-[10px] font-semibold text-white">
                          {it.badge}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <UserMenu name={fullName} email={profile.email} avatar={profile.avatar} onNavigate={navigate} />
    </aside>
  );
}

/* Bottom user card: opens a small menu with "View my page" and "Log out". */
function UserMenu({
  name,
  email,
  avatar,
  onNavigate,
}: {
  name: string;
  email: string;
  avatar: string | null;
  onNavigate: (href: string) => void;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const logOut = async () => {
    setBusy(true);
    await Promise.all([signOut(), new Promise((r) => setTimeout(r, 700))]); // keep the loader readable
    router.replace("/");
  };

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const item = "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13px] hover:bg-soft cursor-pointer";

  return (
    <div ref={ref} className="relative mt-4">
      {open && (
        <div className="absolute bottom-full left-0 right-0 mb-2 rounded-[10px] border border-line bg-white p-1 shadow-[0_12px_30px_-8px_rgba(0,0,0,0.18)] animate-pop-in">
          <button className={item} onClick={() => (setOpen(false), onNavigate("/onboarding/website"))}>
            <Globe className="size-4 text-muted" /> View my page
          </button>
          <div className="my-1 h-px bg-line" />
          <button
            className={cn(item, "text-danger hover:bg-danger-soft")}
            onClick={() => (setOpen(false), setConfirm(true))}
          >
            <LogOut className="size-4" /> Log out
          </button>
        </div>
      )}
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-2.5 rounded-[10px] border border-line bg-white p-2.5 text-left shadow-[0_1px_2px_rgba(0,0,0,0.03)] hover:border-[#d4d4d8] cursor-pointer"
      >
        <Avatar name={name} src={avatar} size={32} dark />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-medium text-ink">{name}</span>
          <span className="block truncate text-[11px] text-muted">{email}</span>
        </span>
        <ChevronsUpDown className="size-4 text-subtle" />
      </button>

      <Modal open={confirm} onClose={() => !busy && setConfirm(false)} className="max-w-[400px] p-6">
        <span className="grid size-11 place-items-center rounded-full bg-danger-soft text-danger">
          <LogOut className="size-5" />
        </span>
        <h2 className="mt-4 text-[18px] font-semibold tracking-[-0.01em] text-ink">Log out of Creators.app?</h2>
        <p className="mt-1.5 text-[14px] leading-[21px] text-muted">
          You&apos;ll need to sign in again to manage your bookings. Your page stays live and fans can still book you.
        </p>
        <div className="mt-6 flex gap-2.5">
          <Button variant="secondary" className="flex-1" disabled={busy} onClick={() => setConfirm(false)}>
            Cancel
          </Button>
          <Button variant="danger" className="flex-1" loading={busy} onClick={logOut}>
            {busy ? "Logging out…" : "Log out"}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
