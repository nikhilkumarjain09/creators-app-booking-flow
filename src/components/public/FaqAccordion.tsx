"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/components/ui";

export type FaqGroup = { title: string; items: { q: string; a: string }[] };

export function FaqAccordion({ groups }: { groups: FaqGroup[] }) {
  const [open, setOpen] = useState<string | null>(`${groups[0]?.title}-0`);

  return (
    <div className="space-y-10">
      {groups.map((g) => (
        <section key={g.title}>
          <h2 className="text-[13px] font-medium uppercase tracking-[0.1em] text-muted">{g.title}</h2>
          <div className="mt-3 divide-y divide-line rounded-[14px] border border-line">
            {g.items.map((it, i) => {
              const id = `${g.title}-${i}`;
              const isOpen = open === id;
              return (
                <div key={id}>
                  <h3>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`${id}-panel`}
                      onClick={() => setOpen(isOpen ? null : id)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[15px] font-medium text-ink transition-colors hover:bg-panel cursor-pointer"
                    >
                      {it.q}
                      <ChevronDown
                        className={cn("size-4 shrink-0 text-muted transition-transform duration-200", isOpen && "rotate-180")}
                      />
                    </button>
                  </h3>
                  <div
                    id={`${id}-panel`}
                    role="region"
                    className={cn("grid transition-[grid-template-rows] duration-200 ease-out", isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
                  >
                    <div className="overflow-hidden">
                      <p className="px-5 pb-4 text-[14px] leading-[23px] text-ink-2" inert={!isOpen || undefined}>
                        {it.a}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
