import Link from "next/link";
import { notFound } from "next/navigation";

const TITLES: Record<string, string> = {
  messages: "Messages",
  analytics: "Analytics",
  brands: "Brands & Work",
  "dm-automation": "DM Automation",
  scheduling: "Scheduling Posts",
  wallet: "Wallet & Earnings",
  learn: "Learn & Earn",
};

export function generateStaticParams() {
  return Object.keys(TITLES).map((section) => ({ section }));
}

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const title = TITLES[section];
  if (!title) notFound();
  return (
    <div className="px-8 pb-10 pt-9">
      <h1 className="text-[24px] font-semibold tracking-[-0.015em] text-ink">{title}</h1>
      <p className="mt-1 text-[14px] text-muted">This section isn&apos;t part of the assignment designs.</p>
      <div className="mt-8 grid h-[320px] place-items-center rounded-xl border border-dashed border-line text-center">
        <div>
          <p className="text-[14px] font-medium text-ink-2">Coming soon</p>
          <Link href="/bookings" className="mt-2 inline-block text-[13px] text-muted underline underline-offset-2 hover:text-ink">
            Go to Bookings
          </Link>
        </div>
      </div>
    </div>
  );
}
