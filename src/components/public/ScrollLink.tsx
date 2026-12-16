"use client";

/**
 * In-page anchor that smooth-scrolls to its target section and keeps the
 * hash in the URL. Falls back to a native jump if the target is missing.
 */
export function ScrollLink({
  to,
  className,
  children,
}: {
  to: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={`#${to}`}
      className={className}
      onClick={(e) => {
        const el = document.getElementById(to);
        if (!el) return;
        e.preventDefault();
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        window.history.replaceState(null, "", `#${to}`);
      }}
    >
      {children}
    </a>
  );
}
