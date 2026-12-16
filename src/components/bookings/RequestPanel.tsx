"use client";

import { useEffect } from "react";
import { CalendarDays, Check, Clock, CreditCard, Video, Phone } from "lucide-react";
import { Avatar, Button, CloseButton, Portal, useScrollLock } from "@/components/ui";
import { inr, type BookingRequest } from "@/lib/bookings-data";

function Row({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3.5">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-line text-ink-2">{icon}</span>
      <div className="min-w-0">
        <p className="text-[12px] text-muted">{label}</p>
        <div className="mt-0.5">{children}</div>
      </div>
    </div>
  );
}

/* C23 — Calls: View details · Fan request (Side panel) */
export function RequestPanel({
  r,
  onClose,
  onAccept,
  onDecline,
}: {
  r: BookingRequest;
  onClose: () => void;
  onAccept: () => void;
  onDecline: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useScrollLock();
  const first = r.name.split(" ")[0];

  return (
    <Portal>
      <div className="fixed inset-0 z-40 bg-black/25 animate-fade-in" onMouseDown={onClose} />
      <aside
        role="dialog"
        aria-label={`${r.name}'s request`}
        className="fixed right-0 top-0 z-50 flex h-screen w-[480px] flex-col bg-white shadow-[-16px_0_40px_-12px_rgba(0,0,0,0.2)] animate-slide-in-right"
      >
        <div className="flex items-start gap-3 border-b border-line px-6 pb-5 pt-6">
          <Avatar name={first} size={40} />
          <div className="min-w-0 flex-1">
            <p className="text-[17px] font-semibold text-ink">{r.name}</p>
            <p className="mt-0.5 text-[12px] text-muted">
              {r.handle} · {r.fanSince}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              <span className="rounded-full bg-soft px-2 py-0.5 text-[11px] font-medium text-ink-2">{r.context}</span>
              <span className="flex items-center gap-1 rounded-full bg-warn-soft px-2 py-0.5 text-[11px] font-medium text-warn">
                <Clock className="size-3" /> {r.respondIn}
              </span>
            </div>
          </div>
          <CloseButton onClick={onClose} />
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
          <Row icon={r.kind === "video" ? <Video className="size-4" /> : <Phone className="size-4" />} label="Call">
            <p className="text-[14px] font-semibold text-ink">
              {r.kind === "video" ? "Video call" : "Voice call"} · {r.minutes} min
            </p>
          </Row>
          <Row icon={<CalendarDays className="size-4" />} label="When">
            <p className="text-[14px] font-semibold text-ink">
              {r.dateLabel} · {r.time} IST
            </p>
            {r.conflict && <p className="mt-1 text-[12px] leading-[18px] text-muted">1 other request for this time — the first one you accept gets the slot.</p>}
          </Row>
          <Row icon={<CreditCard className="size-4" />} label="Payment">
            <p className="text-[14px] font-semibold text-ink">{inr(r.price)} paid</p>
            <p className="mt-1 text-[12px] leading-[18px] text-muted">
              Held safely until you accept. Refunded to {first} automatically if you decline.
            </p>
          </Row>

          <div className="rounded-[12px] bg-[#f4f4f5] p-4">
            <p className="text-[12px] text-muted">Message from {first}</p>
            <p className="mt-1.5 text-[14px] leading-[21px] text-ink">&ldquo;{r.message}&rdquo;</p>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-line px-6 py-4">
          <Button variant="danger-outline" onClick={onDecline}>
            Decline
          </Button>
          <Button onClick={onAccept}>
            <Check className="size-4" strokeWidth={2.5} /> Accept
          </Button>
        </div>
      </aside>
    </Portal>
  );
}
