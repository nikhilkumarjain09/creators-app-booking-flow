"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, BadgeCheck, CalendarDays, Check, Crown, MapPin, Phone, Star, Video } from "lucide-react";
import { Button, CloseButton, Modal, cn } from "@/components/ui";
import { LogoMark } from "@/components/landing";
import { BOOKING_DAYS, CALL_OFFERINGS, MEMBERSHIP, inr, type Offering, type PublicCreator } from "./creators";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function CreatorPage({ creator }: { creator: PublicCreator }) {
  const [booking, setBooking] = useState<Offering["id"] | null>(null);
  const [joining, setJoining] = useState(false);
  const first = creator.name.split(" ")[0];

  return (
    <div className="min-h-screen bg-panel">
      {/* top bar */}
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-14 max-w-[1080px] items-center justify-between px-8">
          <Link href="/" className="flex items-center gap-2" aria-label="Creators.app home">
            <LogoMark size={24} />
            <span className="text-[15px] font-semibold tracking-[-0.01em] text-ink">Creators.app</span>
          </Link>
          <Link href="/login" className="text-[13px] font-medium text-muted transition-colors hover:text-ink">
            Create your own page
          </Link>
        </div>
      </header>

      {/* cover */}
      <div className="h-[200px] bg-[linear-gradient(180deg,#f5c9a1_0%,#e89a6b_45%,#5b4a63_100%)]" />

      <main className="mx-auto max-w-[1080px] px-8 pb-12">
        {/* profile header */}
        <section className="-mt-14 flex items-end justify-between gap-6">
          <div className="flex items-end gap-5">
            <span className="rounded-full bg-brand p-1">
              <span className="grid size-[112px] place-items-center rounded-full border-4 border-white bg-[#ece8ff] text-[34px] font-semibold text-brand">
                {creator.initials}
              </span>
            </span>
            <div className="pb-2">
              <h1 className="flex items-center gap-1.5 text-[26px] font-semibold tracking-[-0.015em] text-ink">
                {creator.name}
                {creator.verified && <BadgeCheck className="size-6 text-brand" aria-label="Verified" />}
              </h1>
              <p className="mt-0.5 flex items-center gap-3 text-[14px] text-muted">
                <span>
                  {creator.tagline} · {creator.followers} followers
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="size-3.5" /> {creator.location}
                </span>
              </p>
            </div>
          </div>
          <div className="flex gap-2 pb-2">
            <Button variant="secondary" onClick={() => setJoining(true)}>
              <Crown className="size-4" /> Join {MEMBERSHIP.name}
            </Button>
            <Button variant="brand" onClick={() => setBooking("video")}>
              <CalendarDays className="size-4" /> Book a call
            </Button>
          </div>
        </section>

        <div className="mt-8 grid grid-cols-1 gap-6 min-[1024px]:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-6">
            {/* about */}
            <section className="rounded-[14px] border border-line bg-white p-6">
              <h2 className="text-[15px] font-semibold text-ink">About</h2>
              <p className="mt-2 text-[14px] leading-[23px] text-ink-2">{creator.bio}</p>
              <div className="mt-5 grid grid-cols-3 gap-3">
                {creator.stats.map((s) => (
                  <div key={s.label} className="rounded-[10px] bg-soft px-4 py-3">
                    <p className="text-[12px] text-muted">{s.label}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-[18px] font-semibold text-ink">
                      {s.value}
                      {s.label === "Rating" && <Star className="size-4 fill-[#f5a524] text-[#f5a524]" />}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* offerings */}
            <section className="rounded-[14px] border border-line bg-white p-6">
              <h2 className="text-[15px] font-semibold text-ink">Book time with {first}</h2>
              <p className="mt-1 text-[13px] text-muted">Pay when you book. Fully refunded if {first} can&apos;t make it.</p>
              <div className="mt-4 space-y-3">
                {CALL_OFFERINGS.map((o) => (
                  <div key={o.id} className="flex items-center justify-between rounded-xl border border-line px-4 py-3.5">
                    <span className="flex items-center gap-3">
                      <span className="grid size-10 place-items-center rounded-xl bg-[#f1eeff] text-brand">
                        {o.id === "video" ? <Video className="size-5" /> : <Phone className="size-5" />}
                      </span>
                      <span>
                        <span className="block text-[14px] font-medium text-ink">{o.label}</span>
                        <span className="text-[13px] text-muted">
                          {inr(o.price)} · {o.minutes} min
                        </span>
                      </span>
                    </span>
                    <Button variant="secondary" size="sm" onClick={() => setBooking(o.id)}>
                      Book
                    </Button>
                  </div>
                ))}
                <div className="flex items-center justify-between rounded-xl border border-brand/30 bg-[#faf9ff] px-4 py-3.5">
                  <span className="flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-xl bg-brand text-white">
                      <Crown className="size-5" />
                    </span>
                    <span>
                      <span className="block text-[14px] font-medium text-ink">{MEMBERSHIP.name}</span>
                      <span className="text-[13px] text-muted">{inr(MEMBERSHIP.price)}/mo · members-only posts &amp; live classes</span>
                    </span>
                  </span>
                  <Button variant="brand" size="sm" onClick={() => setJoining(true)}>
                    Join
                  </Button>
                </div>
              </div>
            </section>

            {/* reviews */}
            {creator.reviews.length > 0 && (
              <section className="rounded-[14px] border border-line bg-white p-6">
                <h2 className="text-[15px] font-semibold text-ink">What people say</h2>
                <div className="mt-4 grid grid-cols-1 gap-3 min-[1200px]:grid-cols-3">
                  {creator.reviews.map((r) => (
                    <figure key={r.name} className="rounded-xl border border-line p-4">
                      <div className="flex gap-0.5" aria-label="5 stars">
                        {[0, 1, 2, 3, 4].map((i) => (
                          <Star key={i} className="size-3.5 fill-[#f5a524] text-[#f5a524]" />
                        ))}
                      </div>
                      <blockquote className="mt-2 text-[13px] leading-[20px] text-ink-2">&ldquo;{r.text}&rdquo;</blockquote>
                      <figcaption className="mt-3 text-[12px] text-muted">
                        <span className="font-medium text-ink">{r.name}</span> · {r.meta}
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* sticky side card */}
          <aside>
            <div className="sticky top-6 rounded-[14px] border border-line bg-white p-5">
              <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-muted">Next available</p>
              <p className="mt-1.5 text-[16px] font-semibold text-ink">
                {BOOKING_DAYS[0].weekday}, {BOOKING_DAYS[0].day} {BOOKING_DAYS[0].month} · {BOOKING_DAYS[0].slots[0].time}
              </p>
              <p className="mt-1 text-[13px] text-muted">Usually confirms within a few hours.</p>
              <Button variant="brand" className="mt-4 w-full" onClick={() => setBooking("video")}>
                Book a call
              </Button>
              <ul className="mt-4 space-y-2 border-t border-line pt-4 text-[13px] text-ink-2">
                {["Secure payment via UPI or card", "Full refund if declined", "Video link sent on confirmation"].map((t) => (
                  <li key={t} className="flex items-center gap-2">
                    <Check className="size-3.5 text-success" strokeWidth={2.5} /> {t}
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>

        <footer className="mt-12 flex justify-center">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-1.5 text-[12px] font-medium text-muted transition-colors hover:text-ink"
          >
            <LogoMark size={16} /> Made with Creators.app
          </Link>
        </footer>
      </main>

      {booking && <BookingModal creator={creator} initial={booking} onClose={() => setBooking(null)} />}
      {joining && <JoinModal creator={creator} onClose={() => setJoining(false)} />}
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Field({
  label,
  error,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) {
  return (
    <label className="block">
      <span className="text-[13px] font-medium text-ink-2">{label}</span>
      <input
        {...props}
        aria-invalid={!!error || undefined}
        className={cn(
          "mt-1.5 h-10 w-full rounded-[10px] border bg-white px-3.5 text-[14px] text-ink outline-none transition-[border,box-shadow] placeholder:text-subtle",
          error
            ? "border-danger focus:shadow-[0_0_0_3px_rgba(229,72,77,0.15)]"
            : "border-line focus:border-ink focus:shadow-[0_0_0_3px_rgba(15,15,16,0.06)]",
        )}
      />
      {error && (
        <span className="mt-1.5 flex items-center gap-1.5 text-[12px] text-danger">
          <AlertTriangle className="size-3.5 shrink-0 text-danger" strokeWidth={1.75} /> {error}
        </span>
      )}
    </label>
  );
}

function useContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [tried, setTried] = useState(false);
  const errors = {
    name: name.trim().length < 2 ? "Please enter your name" : undefined,
    email: !email.trim() ? "Please enter your email" : !EMAIL_RE.test(email.trim()) ? "That email doesn't look right" : undefined,
  };
  return {
    name,
    email,
    setName,
    setEmail,
    tried,
    setTried,
    valid: !errors.name && !errors.email,
    errors: tried ? errors : { name: undefined, email: undefined },
  };
}

function SuccessState({ title, body, onClose }: { title: string; body: React.ReactNode; onClose: () => void }) {
  return (
    <div className="flex flex-col items-center px-6 pb-6 pt-10 text-center animate-fade-in">
      <span className="grid size-14 place-items-center rounded-full bg-success-soft text-success">
        <Check className="size-7" strokeWidth={2.5} />
      </span>
      <h2 className="mt-4 text-[18px] font-semibold text-ink">{title}</h2>
      <p className="mt-1.5 max-w-[340px] text-[13px] leading-[20px] text-muted">{body}</p>
      <Button variant="secondary" className="mt-6 w-full" onClick={onClose}>
        Done
      </Button>
    </div>
  );
}

function BookingModal({ creator, initial, onClose }: { creator: PublicCreator; initial: Offering["id"]; onClose: () => void }) {
  const first = creator.name.split(" ")[0];
  const [kind, setKind] = useState<Offering["id"]>(initial);
  const [dayId, setDayId] = useState(BOOKING_DAYS[0].id);
  const [slot, setSlot] = useState<string | null>(null);
  const [slotError, setSlotError] = useState(false);
  const form = useContactForm();
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const offering = CALL_OFFERINGS.find((o) => o.id === kind)!;
  const day = BOOKING_DAYS.find((d) => d.id === dayId)!;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    form.setTried(true);
    setSlotError(!slot);
    if (!slot || !form.valid) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setDone(true);
    }, 1000);
  };

  return (
    <Modal open onClose={onClose} className="max-w-[520px]">
      {done ? (
        <SuccessState
          title={`Request sent — ${first} will confirm within 48h`}
          body={
            <>
              {offering.label} · {day.weekday}, {day.day} {day.month} at {slot}. We&apos;ve emailed the details to{" "}
              <span className="font-medium text-ink">{form.email.trim()}</span>. You&apos;re only charged if {first} accepts.
            </>
          }
          onClose={onClose}
        />
      ) : (
        <form onSubmit={submit} noValidate className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-[18px] font-semibold text-ink">Book a call with {first}</h2>
              <p className="mt-1 text-[13px] text-muted">Pick a type, a day and a time that works for you.</p>
            </div>
            <CloseButton onClick={onClose} className="-mr-1" />
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Call type">
            {CALL_OFFERINGS.map((o) => (
              <button
                key={o.id}
                type="button"
                role="radio"
                aria-checked={kind === o.id}
                onClick={() => setKind(o.id)}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer",
                  kind === o.id ? "border-ink bg-white shadow-[0_0_0_1px_var(--color-ink)]" : "border-line hover:bg-soft",
                )}
              >
                {o.id === "video" ? <Video className="size-4 text-brand" /> : <Phone className="size-4 text-brand" />}
                <span>
                  <span className="block text-[13px] font-medium text-ink">{o.label}</span>
                  <span className="text-[12px] text-muted">
                    {inr(o.price)} · {o.minutes} min
                  </span>
                </span>
              </button>
            ))}
          </div>

          <p className="mt-5 text-[13px] font-medium text-ink-2">Day</p>
          <div className="mt-2 grid grid-cols-7 gap-1.5">
            {BOOKING_DAYS.map((d) => {
              const off = d.slots.every((s) => s.taken);
              return (
                <button
                  key={d.id}
                  type="button"
                  disabled={off}
                  aria-pressed={dayId === d.id}
                  onClick={() => {
                    setDayId(d.id);
                    setSlot(null);
                  }}
                  className={cn(
                    "flex flex-col items-center rounded-[10px] border py-2 transition-colors cursor-pointer disabled:cursor-not-allowed disabled:border-line-2 disabled:text-subtle disabled:line-through",
                    dayId === d.id ? "border-ink bg-ink text-white" : "border-line text-ink hover:bg-soft",
                  )}
                >
                  <span className={cn("text-[11px]", dayId === d.id ? "text-white/70" : "text-muted")}>{d.weekday}</span>
                  <span className="text-[15px] font-semibold">{d.day}</span>
                </button>
              );
            })}
          </div>

          <p className="mt-5 flex items-center justify-between text-[13px] font-medium text-ink-2">
            Time <span className="font-normal text-subtle">India Standard Time</span>
          </p>
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {day.slots.map((s) => (
              <button
                key={s.time}
                type="button"
                disabled={s.taken}
                aria-pressed={slot === s.time}
                onClick={() => {
                  setSlot(s.time);
                  setSlotError(false);
                }}
                className={cn(
                  "h-9 rounded-[10px] border text-[13px] font-medium transition-colors cursor-pointer disabled:cursor-not-allowed disabled:border-line-2 disabled:text-subtle disabled:line-through",
                  slot === s.time ? "border-brand bg-brand text-white" : "border-line text-ink-2 hover:bg-soft",
                )}
              >
                {s.time}
              </button>
            ))}
          </div>
          {slotError && (
            <p className="mt-1.5 flex items-center gap-1.5 text-[12px] text-danger">
              <AlertTriangle className="size-3.5 shrink-0 text-danger" strokeWidth={1.75} /> Pick a time to continue
            </p>
          )}

          <div className="mt-5 grid grid-cols-2 gap-3">
            <Field
              label="Your name"
              placeholder="Priya Sharma"
              autoComplete="name"
              value={form.name}
              onChange={(e) => form.setName(e.target.value)}
              error={form.errors.name}
            />
            <Field
              label="Email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              value={form.email}
              onChange={(e) => form.setEmail(e.target.value)}
              error={form.errors.email}
            />
          </div>

          <div className="mt-5 flex items-center justify-between rounded-[10px] bg-soft px-3.5 py-2.5 text-[13px]">
            <span className="text-ink-2">
              {offering.label} · {day.weekday}, {day.day} {day.month}
              {slot ? ` · ${slot}` : ""}
            </span>
            <span className="font-semibold text-ink">{inr(offering.price)}</span>
          </div>

          <div className="mt-6 flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" variant="brand" loading={loading}>
              {loading ? "Sending request…" : "Request booking"}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}

function JoinModal({ creator, onClose }: { creator: PublicCreator; onClose: () => void }) {
  const first = creator.name.split(" ")[0];
  const form = useContactForm();
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    form.setTried(true);
    if (!form.valid) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setDone(true);
    }, 1000);
  };

  return (
    <Modal open onClose={onClose} className="max-w-[440px]">
      {done ? (
        <SuccessState
          title={`Welcome to the ${MEMBERSHIP.name}!`}
          body={
            <>
              You&apos;re in, {form.name.trim().split(" ")[0]}. Your login link and first members-only post from {first} are on the way to{" "}
              <span className="font-medium text-ink">{form.email.trim()}</span>.
            </>
          }
          onClose={onClose}
        />
      ) : (
        <form onSubmit={submit} noValidate className="p-6">
          <div className="flex items-start justify-between">
            <span className="grid size-10 place-items-center rounded-xl bg-brand text-white">
              <Crown className="size-5" />
            </span>
            <CloseButton onClick={onClose} className="-mr-1" />
          </div>
          <h2 className="mt-4 text-[18px] font-semibold text-ink">Join {first}&apos;s {MEMBERSHIP.name}</h2>
          <p className="mt-1 text-[13px] text-muted">
            <span className="font-semibold text-ink">{inr(MEMBERSHIP.price)}</span>/month · billed monthly
          </p>
          <ul className="mt-4 space-y-2">
            {MEMBERSHIP.perks.map((p) => (
              <li key={p} className="flex items-center gap-2 text-[13px] text-ink-2">
                <Check className="size-3.5 text-success" strokeWidth={2.5} /> {p}
              </li>
            ))}
          </ul>
          <div className="mt-5 space-y-3">
            <Field
              label="Your name"
              placeholder="Priya Sharma"
              autoComplete="name"
              value={form.name}
              onChange={(e) => form.setName(e.target.value)}
              error={form.errors.name}
            />
            <Field
              label="Email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              value={form.email}
              onChange={(e) => form.setEmail(e.target.value)}
              error={form.errors.email}
            />
          </div>
          <Button type="submit" variant="brand" className="mt-6 w-full" loading={loading}>
            {loading ? "Joining…" : `Join for ${inr(MEMBERSHIP.price)}/mo`}
          </Button>
          <p className="mt-3 text-center text-[11px] text-subtle">Demo checkout — no payment is taken.</p>
        </form>
      )}
    </Modal>
  );
}
