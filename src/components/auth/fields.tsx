"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft, Eye, EyeOff, X } from "lucide-react";
import { Tooltip, cn } from "@/components/ui";
import { LandingPage } from "@/components/landing";

export function AuthCard({ children, className }: { children: React.ReactNode; className?: string }) {
  const close = useContext(CloseContext);
  return (
    <div
      className={cn(
        "relative w-full rounded-[20px] border border-line-2 bg-white shadow-[0_20px_50px_-16px_rgba(15,15,16,0.18)] animate-pop-in",
        className,
      )}
    >
      <div className="absolute right-4 top-4 z-10">
        <Tooltip label="Close">
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="grid size-8 cursor-pointer place-items-center rounded-lg text-muted transition-colors hover:bg-soft hover:text-ink"
          >
            <X className="size-[18px]" />
          </button>
        </Tooltip>
      </div>
      {children}
    </div>
  );
}

export function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Back"
      className="mb-5 -ml-1.5 grid size-8 place-items-center rounded-md text-[#5f5f69] transition-colors hover:bg-soft hover:text-ink active:bg-[#ececee] cursor-pointer"
    >
      <ArrowLeft className="size-4" strokeWidth={1.75} />
    </button>
  );
}

export function FieldError({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-2.5 flex items-start gap-2 text-[14px] leading-5 text-danger-ink">
      {/* Figma: red outline warning triangle, message in dark red */}
      <AlertTriangle className="mt-[1px] size-[18px] shrink-0 text-danger" strokeWidth={1.75} />
      <span>{children}</span>
    </p>
  );
}

export const inputBase =
  "h-14 w-full rounded-[10px] border bg-white px-4 text-[15px] text-ink outline-none transition-[border,box-shadow] placeholder:text-subtle";

export function inputState(error?: boolean) {
  return error
    ? "border-danger focus:shadow-[0_0_0_3px_rgba(229,72,77,0.15)]"
    : "border-line focus:border-ink focus:shadow-[0_0_0_3px_rgba(15,15,16,0.06)]";
}

export function TextInput({
  error,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { error?: boolean }) {
  return <input {...props} className={cn(inputBase, inputState(error), className)} />;
}

export function PasswordInput({
  error,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { error?: boolean }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input
        {...props}
        type={show ? "text" : "password"}
        className={cn(inputBase, inputState(error), "pr-12")}
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        className="absolute right-3 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-md text-muted hover:text-ink cursor-pointer"
      >
        {show ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
      </button>
    </div>
  );
}

/** Grey box that shows the email being used, with an Edit link. */
export function EmailChip({ email, onEdit }: { email: string; onEdit: () => void }) {
  return (
    <div className="flex h-12 items-center justify-between rounded-[10px] bg-[#f4f4f5] px-4">
      <span className="truncate text-[14px] text-ink-2">{email}</span>
      <button type="button" onClick={onEdit} className="text-[13px] font-semibold text-ink hover:underline cursor-pointer">
        Edit
      </button>
    </div>
  );
}

export function OtpInput({
  value,
  onChange,
  error,
  length = 6,
}: {
  value: string;
  onChange: (v: string) => void;
  error?: boolean;
  length?: number;
}) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  // value keeps positions with spaces for empty boxes, e.g. "12 4  "
  const digits = Array.from({ length }, (_, i) => (value[i] ?? "").trim());
  const latest = useRef(digits);
  useEffect(() => {
    latest.current = digits;
  });

  const setAt = (i: number, d: string) => {
    const arr = latest.current.slice();
    arr[i] = d;
    latest.current = arr;
    onChange(arr.map((x) => x || " ").join("").trimEnd());
  };

  return (
    <div className={length > 6 ? "flex gap-2" : "flex gap-3"} onPaste={(e) => {
      const t = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, length);
      if (t) {
        e.preventDefault();
        onChange(t);
        refs.current[Math.min(t.length, length - 1)]?.focus();
      }
    }}>
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          inputMode="numeric"
          aria-label={`Digit ${i + 1}`}
          value={d}
          autoFocus={i === 0}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            const v = e.target.value.replace(/\D/g, "");
            if (v.length <= 1) {
              setAt(i, v);
              if (v && i < length - 1) refs.current[i + 1]?.focus();
              return;
            }
            // several digits at once (fast typing / autofill): spread forward
            v.slice(0, length - i).split("").forEach((c, k) => setAt(i + k, c));
            refs.current[Math.min(i + v.length, length - 1)]?.focus();
          }}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !d && i > 0) refs.current[i - 1]?.focus();
            if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
            if (e.key === "ArrowRight" && i < length - 1) refs.current[i + 1]?.focus();
          }}
          className={cn(
            "h-14 w-full min-w-0 rounded-[10px] border bg-white text-center text-[20px] font-semibold text-ink outline-none transition-[border,box-shadow]",
            inputState(error),
          )}
        />
      ))}
    </div>
  );
}

export function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-[18px]" aria-hidden>
      <path fill="#4285F4" d="M23.5 12.27c0-.82-.07-1.6-.2-2.36H12v4.47h6.45a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.57-5.17 3.57-8.73Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.95-2.9l-3.88-3.01c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.11A12 12 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.27 14.28a7.2 7.2 0 0 1 0-4.56V6.61h-4a12 12 0 0 0 0 10.78l4-3.11Z" />
      <path fill="#EA4335" d="M12 4.76c1.76 0 3.34.61 4.59 1.8l3.44-3.44A11.98 11.98 0 0 0 1.27 6.61l4 3.11C6.22 6.87 8.87 4.76 12 4.76Z" />
    </svg>
  );
}

export function AppleIcon({ className = "size-[18px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="currentColor">
      <path d="M16.37 12.73c-.02-2.3 1.88-3.4 1.96-3.46-1.07-1.56-2.73-1.78-3.32-1.8-1.41-.14-2.76.83-3.48.83-.72 0-1.82-.81-3-.79-1.54.02-2.97.9-3.76 2.28-1.6 2.78-.41 6.9 1.15 9.16.76 1.1 1.67 2.34 2.86 2.3 1.15-.05 1.58-.74 2.97-.74s1.78.74 2.99.72c1.24-.02 2.02-1.12 2.77-2.23.87-1.28 1.23-2.52 1.25-2.58-.03-.01-2.4-.92-2.42-3.65ZM14.1 5.98c.63-.77 1.06-1.83.94-2.89-.91.04-2.01.61-2.67 1.37-.58.67-1.1 1.76-.96 2.8 1.02.08 2.06-.52 2.69-1.28Z" />
    </svg>
  );
}

/** Faded landing page behind an auth card (same as the /login screen). */
/** Lets the card's × button play the exit animation before leaving. */
const CloseContext = createContext<() => void>(() => {});

export function AuthBackdrop({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [closing, setClosing] = useState(false);

  // Have the landing page ready so the close lands instantly after the animation.
  useEffect(() => {
    router.prefetch("/");
    // Page hidden (kept alive by Next) → be visible again when it is shown next time.
    return () => setClosing(false);
  }, [router]);

  const close = useCallback(() => {
    setClosing(true);
    window.setTimeout(() => router.push("/"), 170);
  }, [router]);

  return (
    <CloseContext.Provider value={close}>
      {/* Exactly one screen tall: the faded landing never scrolls (only the card area does if it's
          taller than the screen). In normal flow, so it lines up pixel-for-pixel with the real landing. */}
      <div className="relative h-dvh overflow-clip">
        <div aria-hidden className="pointer-events-none select-none">
          <LandingPage interactive={false} />
        </div>
        <div
          className={cn(
            "absolute inset-0 z-40 bg-white/55 backdrop-blur-[1.5px]",
            closing ? "animate-backdrop-out" : "animate-backdrop-in",
          )}
        />
        <div
          className={cn(
            "absolute inset-0 z-50 flex overflow-y-auto overscroll-contain p-4",
            closing && "pointer-events-none animate-card-out",
          )}
        >
          <div className="m-auto flex w-full justify-center py-4">{children}</div>
        </div>
      </div>
    </CloseContext.Provider>
  );
}
