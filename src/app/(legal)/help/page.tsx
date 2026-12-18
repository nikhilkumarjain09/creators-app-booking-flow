import { LifeBuoy, Mail } from "lucide-react";
import { FaqAccordion, type FaqGroup } from "@/components/public/FaqAccordion";

export const metadata = { title: "Help centre · Creators.app" };

const FAQ: FaqGroup[] = [
  {
    title: "Getting started",
    items: [
      {
        q: "How do I set up my creator page?",
        a: "Sign up, pick a username and add a photo. Your page goes live at creators.app/yourname straight away. Add offerings like 1:1 calls or a membership from your dashboard whenever you're ready.",
      },
      {
        q: "Does it cost anything to start?",
        a: "No. The Free plan has no monthly fee and no transaction fees. Pro is ₹499/month and adds the AI brand agent, a custom domain and priority support.",
      },
      {
        q: "Can I use my own domain?",
        a: "Yes, custom domains are part of the Pro plan. Add yours under Settings → Domain and follow the DNS steps.",
      },
    ],
  },
  {
    title: "Bookings & calls",
    items: [
      {
        q: "Do I have to accept every booking?",
        a: "No. Every request waits for your approval. Payment is held until you accept, and declined or expired requests are refunded automatically.",
      },
      {
        q: "How do fans join the call?",
        a: "Once you accept, both of you get a calendar invite with a private video link. Calls run in the browser — no app download needed.",
      },
      {
        q: "What if I need to cancel?",
        a: "Cancel from Bookings → Upcoming. The fan is refunded in full and can rebook from your open times.",
      },
    ],
  },
  {
    title: "Payments & payouts",
    items: [
      {
        q: "When do I get paid?",
        a: "Payouts land in your bank account within 2 working days of a completed call or membership charge.",
      },
      {
        q: "Which payment methods can fans use?",
        a: "UPI, all major debit and credit cards, and net banking. International cards are supported too.",
      },
    ],
  },
];

export default function HelpPage() {
  return (
    <div className="mx-auto max-w-[760px] px-8 pb-20 pt-14">
      <span className="grid size-11 place-items-center rounded-xl bg-[#f1eeff] text-brand">
        <LifeBuoy className="size-5" />
      </span>
      <h1 className="mt-5 text-[36px] font-semibold tracking-[-0.02em] text-ink">How can we help?</h1>
      <p className="mt-2 text-[15px] leading-[24px] text-muted">
        Answers to the questions creators ask most. Creators.app is a demo product, so these are sample answers.
      </p>

      <div className="mt-10">
        <FaqAccordion groups={FAQ} />
      </div>

      <div className="mt-12 flex items-center justify-between gap-6 rounded-2xl bg-[#141416] px-7 py-6 text-white">
        <div>
          <h2 className="text-[18px] font-semibold">Still stuck?</h2>
          <p className="mt-1 text-[14px] text-white/60">Our team replies within one working day.</p>
        </div>
        <a
          href="mailto:support@creators.app"
          className="inline-flex h-10 shrink-0 items-center gap-2 rounded-[10px] bg-white px-4 text-[14px] font-medium text-ink transition-colors hover:bg-white/90"
        >
          <Mail className="size-4" /> Contact support
        </a>
      </div>
    </div>
  );
}
