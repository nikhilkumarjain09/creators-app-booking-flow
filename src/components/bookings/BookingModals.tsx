"use client";

import { useState } from "react";
import { AlertTriangle, CreditCard } from "lucide-react";
import { Button, Checkbox, CloseButton, Modal, cn } from "@/components/ui";
import { inr, type BookingRequest, type UpcomingCall } from "@/lib/bookings-data";

const REASONS = ["I'm not available then", "Not something I offer", "Fully booked this week", "Other"];

/* C36 — Calls: Decline · Fan (Modal) */
export function DeclineModal({ r, onClose, onConfirm }: { r: BookingRequest; onClose: () => void; onConfirm: () => void }) {
  const first = r.name.split(" ")[0];
  const [reason, setReason] = useState(REASONS[0]);
  const [msg, setMsg] = useState("");
  const [sendLink, setSendLink] = useState(true);
  const [loading, setLoading] = useState(false);

  return (
    <Modal open onClose={onClose} className="max-w-[520px]">
      <div className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-[18px] font-semibold text-ink">Decline {first}&apos;s request?</h2>
            <p className="mt-1 text-[13px] text-muted">
              {r.dateLabel} · {r.time.split(" – ")[0]} {r.time.slice(-2)} · {r.kind === "video" ? "Video" : "Voice"} · {r.minutes} min ·{" "}
              {inr(r.price)}
            </p>
          </div>
          <CloseButton onClick={onClose} className="-mr-1" />
        </div>

        <p className="mt-5 text-[13px] font-medium text-ink-2">Reason</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {REASONS.map((x) => (
            <button
              key={x}
              onClick={() => setReason(x)}
              className={cn(
                "h-8 rounded-full border px-3 text-[13px] transition-colors cursor-pointer",
                reason === x ? "border-ink bg-ink text-white" : "border-line text-ink-2 hover:bg-soft",
              )}
            >
              {x}
            </button>
          ))}
        </div>

        <p className="mt-5 text-[13px] font-medium text-ink-2">
          Message for {first} <span className="font-normal text-subtle">(optional)</span>
        </p>
        <p className="mt-0.5 text-[12px] text-muted">{first} will see this. A short note usually helps.</p>
        <div className="relative mt-2">
          <textarea
            value={msg}
            maxLength={200}
            onChange={(e) => setMsg(e.target.value)}
            placeholder={`e.g. "So sorry ${first}, I'm traveling that day — would love to chat another time!"`}
            className="h-[92px] w-full resize-none rounded-[10px] border border-line px-3.5 py-3 text-[14px] outline-none placeholder:text-subtle focus:border-ink"
          />
          <span className="absolute bottom-2.5 right-3 text-[11px] text-subtle">{msg.length} / 200</span>
        </div>

        <div className="mt-4 flex items-start gap-3">
          <Checkbox checked={sendLink} onChange={setSendLink} className="mt-0.5" label="Send booking link" />
          <div>
            <p className="text-[13px] font-medium text-ink">Send my booking link so {first} can pick another time</p>
            <p className="text-[12px] text-muted">They&apos;ll see your open times for the next 30 days.</p>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 rounded-[10px] bg-[#f4f4f5] px-3.5 py-2.5 text-[12px] text-ink-2">
          <CreditCard className="size-3.5 text-muted" />
          {first} gets their {inr(r.price)} back automatically. The slot opens up for others.
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="danger"
            loading={loading}
            onClick={() => {
              setLoading(true);
              setTimeout(onConfirm, 600);
            }}
          >
            Decline request
          </Button>
        </div>
      </div>
    </Modal>
  );
}

/* C49 — Cancel one / all upcoming calls (confirmation) */
export function CancelCallsModal({
  calls,
  all,
  onClose,
  onConfirm,
}: {
  calls: UpcomingCall[];
  all: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const total = calls.reduce((s, c) => s + c.price, 0);
  return (
    <Modal open onClose={onClose} className="max-w-[440px]">
      <div className="p-6">
        <span className="grid size-10 place-items-center rounded-full bg-danger-soft text-danger">
          <AlertTriangle className="size-5" />
        </span>
        <h2 className="mt-4 text-[18px] font-semibold text-ink">
          {all ? `Cancel all ${calls.length} upcoming calls?` : `Cancel your call with ${calls[0]?.name.split(" ")[0]}?`}
        </h2>
        <p className="mt-1.5 text-[13px] leading-5 text-muted">
          {all ? "Everyone" : calls[0]?.name.split(" ")[0]} will be notified and refunded {inr(total)} in total. This can&apos;t be
          undone.
        </p>
        <ul className="mt-4 divide-y divide-line rounded-[10px] border border-line">
          {calls.map((c) => (
            <li key={c.id} className="flex items-center justify-between px-3.5 py-2.5 text-[13px]">
              <span className="font-medium text-ink">{c.name}</span>
              <span className="text-muted">
                {c.weekday === "TODAY" ? "Today" : c.weekday.charAt(0) + c.weekday.slice(1).toLowerCase()} {c.day} · {c.time.split(" – ")[0]}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Keep calls
          </Button>
          <Button
            variant="danger"
            loading={loading}
            onClick={() => {
              setLoading(true);
              setTimeout(onConfirm, 600);
            }}
          >
            {all ? "Cancel all calls" : "Cancel call"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
