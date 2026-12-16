"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};
import { createPortal } from "react-dom";
import { Check, Loader2, X } from "lucide-react";

export function cn(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

/* ------------------------------------------------------------------ */
/* Buttons                                                             */
/* ------------------------------------------------------------------ */

type BtnVariant = "primary" | "secondary" | "ghost" | "danger" | "danger-outline" | "brand" | "social";

const variants: Record<BtnVariant, string> = {
  primary: "bg-ink text-white hover:bg-ink-2 disabled:bg-[#d4d4d8] disabled:text-white",
  brand: "bg-brand text-white hover:bg-brand-hover disabled:bg-[#e4e4e7] disabled:text-[#a1a1aa]",
  secondary: "bg-white text-ink border border-line hover:bg-soft disabled:text-subtle",
  ghost: "text-ink hover:bg-soft",
  danger: "bg-danger text-white hover:bg-[#d73f44]",
  "danger-outline": "bg-white text-danger border border-[#f4c7c8] hover:bg-danger-soft",
  social: "bg-[#fafafa] text-ink border border-line hover:bg-soft",
};

export function Button({
  variant = "primary",
  size = "md",
  loading,
  className,
  children,
  onClick,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: BtnVariant;
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}) {
  const sizes = {
    sm: "h-8 px-3 text-[13px] rounded-lg gap-1.5",
    md: "h-10 px-4 text-[14px] rounded-[10px] gap-2",
    lg: "h-12 px-5 text-[15px] rounded-[10px] gap-2",
  };
  return (
    <button
      {...props}
      onClick={loading ? undefined : onClick}
      aria-busy={loading || undefined}
      className={cn(
        "inline-flex select-none items-center justify-center font-medium transition-colors cursor-pointer disabled:cursor-not-allowed",
        loading && "pointer-events-none opacity-85",
        sizes[size],
        variants[variant],
        className,
      )}
    >
      {loading && <Loader2 className="size-4 animate-spin-slow" />}
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Modal                                                               */
/* ------------------------------------------------------------------ */

/**
 * Stops the page behind an open modal/panel from scrolling. Ref-counted so stacked
 * modals work; pads the body by the scrollbar width so nothing shifts sideways.
 */
let scrollLocks = 0;
export function useScrollLock(active = true) {
  useEffect(() => {
    if (!active) return;
    const html = document.documentElement;
    if (scrollLocks++ === 0) {
      const gap = window.innerWidth - html.clientWidth;
      html.style.overflow = "hidden";
      if (gap > 0) document.body.style.paddingRight = `${gap}px`;
    }
    return () => {
      if (--scrollLocks === 0) {
        html.style.overflow = "";
        document.body.style.paddingRight = "";
      }
    };
  }, [active]);
}

export function Portal({ children }: { children: React.ReactNode }) {
  const mounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
  return mounted ? createPortal(children, document.body) : null;
}

export function Modal({
  open,
  onClose,
  children,
  className,
  overlayClassName,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
  overlayClassName?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  useScrollLock(open);

  if (!open) return null;
  return (
    <Portal>
      <div
        className={cn("fixed inset-0 z-50 flex overflow-y-auto overscroll-contain bg-black/40 p-4 animate-fade-in", overlayClassName)}
        onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      >
        <div
          role="dialog"
          aria-modal="true"
          className={cn("relative m-auto w-full rounded-2xl bg-white shadow-[0_24px_60px_-12px_rgba(0,0,0,0.25)] animate-pop-in", className)}
        >
          {children}
        </div>
      </div>
    </Portal>
  );
}

export function CloseButton({ onClick, className }: { onClick: () => void; className?: string }) {
  return (
    <Tooltip label="Close">
      <button
        type="button"
        aria-label="Close"
        onClick={onClick}
        className={cn("grid size-7 place-items-center rounded-md text-muted hover:bg-soft hover:text-ink cursor-pointer", className)}
      >
        <X className="size-4" />
      </button>
    </Tooltip>
  );
}

/* ------------------------------------------------------------------ */
/* Toasts (green pill, bottom centre)                                  */
/* ------------------------------------------------------------------ */

type Toast = { id: number; message: React.ReactNode; tone?: "success" | "dark" };
const ToastCtx = createContext<(message: React.ReactNode, tone?: Toast["tone"]) => void>(() => {});

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const id = useRef(0);
  const push = useCallback((message: React.ReactNode, tone: Toast["tone"] = "success") => {
    const t = { id: ++id.current, message, tone };
    setToasts((ts) => [...ts, t]);
    setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== t.id)), 3200);
  }, []);
  return (
    <ToastCtx.Provider value={push}>
      {children}
      <Portal>
        {toasts.map((t, i) => (
          <div
            key={t.id}
            style={{ bottom: 40 + i * 56 }}
            className={cn(
              "fixed left-1/2 z-[70] flex items-center gap-2 rounded-[10px] px-4 py-2.5 text-[13px] font-medium text-white shadow-[0_10px_30px_-8px_rgba(0,0,0,0.3)] animate-toast-in",
              t.tone === "dark" ? "bg-ink" : "bg-success",
            )}
          >
            <Check className="size-4" strokeWidth={2.5} />
            {t.message}
          </div>
        ))}
      </Portal>
    </ToastCtx.Provider>
  );
}

export const useToast = () => useContext(ToastCtx);

/* ------------------------------------------------------------------ */
/* Misc                                                                */
/* ------------------------------------------------------------------ */

/** Small dark tooltip shown below the child on hover or keyboard focus. */
export function Tooltip({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <span className="group/tip relative inline-flex">
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute left-1/2 top-full mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-ink px-2 py-1 text-[11px] font-medium text-white opacity-0 shadow-md transition-opacity delay-150 group-hover/tip:opacity-100 group-focus-within/tip:opacity-100"
      >
        {label}
      </span>
    </span>
  );
}

export function Checkbox({
  checked,
  onChange,
  className,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  className?: string;
  label?: string;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "grid size-[18px] shrink-0 place-items-center rounded-[5px] border transition-colors cursor-pointer",
        checked ? "border-ink bg-ink text-white" : "border-[#d4d4d8] bg-white hover:border-[#a1a1aa]",
        className,
      )}
    >
      {checked && <Check className="size-3" strokeWidth={3} />}
    </button>
  );
}

export function Avatar({
  name,
  src,
  size = 28,
  className,
  dark,
}: {
  name: string;
  src?: string | null;
  size?: number;
  className?: string;
  dark?: boolean;
}) {
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  if (src)
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={name} width={size} height={size} className={cn("shrink-0 rounded-full object-cover", className)} style={{ width: size, height: size }} />;
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-full font-medium",
        dark ? "bg-ink text-white" : "bg-soft text-ink-2 border border-line",
        className,
      )}
      style={{ width: size, height: size, fontSize: Math.max(10, size * 0.38) }}
    >
      {initials}
    </span>
  );
}
