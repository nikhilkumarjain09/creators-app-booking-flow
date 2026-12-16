"use client";

import { useState } from "react";
import { MonitorPlay, Video, X } from "lucide-react";
import { Avatar, Button, Portal, useToast } from "@/components/ui";
import { useDashboard, type CallPhase } from "./DashboardContext";

/**
 * C51 / C51b — "Any page" notifications for the next call.
 * Pops up (top-right) when the join window opens and again when the call starts.
 */
export function CallNotifications() {
  const { callPhase, setCallPhase } = useDashboard();
  const toast = useToast();
  // a notification shows for each phase until dismissed
  const [dismissed, setDismissed] = useState<CallPhase | null>(null);
  const visible = callPhase !== "later" && dismissed !== callPhase ? callPhase : null;
  const setVisible = (v: null) => v === null && setDismissed(callPhase);

  if (!visible) return null;

  return (
    <Portal>
      <div
        key={visible}
        role="status"
        className="fixed right-6 top-6 z-[60] w-[360px] rounded-[14px] border border-line bg-white p-4 shadow-[0_16px_40px_-12px_rgba(0,0,0,0.22)] animate-notif-in"
      >
        <div className="flex gap-3">
          <Avatar name="Kabir Singh" size={32} />
          <div className="min-w-0 flex-1">
            {visible === "soon" ? (
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted">Starts in 10 min</p>
            ) : (
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-danger">
                <span className="size-1.5 rounded-full bg-danger" /> Live now
              </p>
            )}
            <p className="mt-1 text-[14px] font-semibold leading-5 text-ink">
              {visible === "soon" ? "Your call with Kabir is coming up" : "Kabir is waiting — your call has started"}
            </p>
            <p className="mt-0.5 text-[12px] text-muted">Kabir Singh · Video · 30 min</p>
          </div>
          <button aria-label="Dismiss notification" onClick={() => setVisible(null)} className="-mr-1 -mt-1 grid size-6 place-items-center rounded-md text-subtle hover:bg-soft hover:text-ink cursor-pointer">
            <X className="size-3.5" />
          </button>
        </div>

        <div className="mt-3.5 grid grid-cols-2 gap-2">
          {visible === "soon" ? (
            <>
              <Button variant="secondary" size="sm" onClick={() => {
                setVisible(null);
                toast("We'll remind you in 5 minutes", "dark");
              }}>
                Remind me in 5 min
              </Button>
              <Button size="sm" onClick={() => {
                setVisible(null);
                toast("Opening the call lobby…", "dark");
              }}>
                <MonitorPlay className="size-3.5" /> Open lobby
              </Button>
            </>
          ) : (
            <>
              <Button variant="secondary" size="sm" onClick={() => setVisible(null)}>
                Dismiss
              </Button>
              <Button variant="danger" size="sm" onClick={() => {
                setVisible(null);
                setCallPhase("live");
                toast("Joining your call with Kabir…", "dark");
              }}>
                <Video className="size-3.5" /> Join now
              </Button>
            </>
          )}
        </div>
      </div>
    </Portal>
  );
}
