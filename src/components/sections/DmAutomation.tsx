"use client";

import { useRef, useState } from "react";
import {
  AlertTriangle,
  Braces,
  ChevronDown,
  Copy,
  MessageCircle,
  MousePointerClick,
  Pencil,
  Plus,
  Reply,
  Send,
  Trash2,
  UserPlus,
  X,
  Zap,
} from "lucide-react";
import { Avatar, Button, CloseButton, Modal, Tooltip, cn, useToast } from "@/components/ui";

/* ------------------------------------------------------------------ */
/* Types & sample data                                                 */
/* ------------------------------------------------------------------ */

type Trigger = "comment" | "follower" | "story";
type Automation = {
  id: string;
  name: string;
  trigger: Trigger;
  keywords: string[];
  message: string;
  active: boolean;
  sent: number;
  clicks: number;
};

const TRIGGERS: Record<Trigger, { label: string; short: string; help: string; icon: typeof MessageCircle }> = {
  comment: {
    label: "Comment keyword",
    short: "Comments with",
    help: "Sends a DM when someone comments one of your keywords on a post or Reel.",
    icon: MessageCircle,
  },
  follower: {
    label: "New follower",
    short: "New follower",
    help: "Sends a DM to everyone who starts following you.",
    icon: UserPlus,
  },
  story: {
    label: "Story reply",
    short: "Story replies with",
    help: "Sends a DM when someone replies to your story. Leave keywords empty to reply to every story reply.",
    icon: Reply,
  },
};

const INITIAL: Automation[] = [
  {
    id: "price",
    name: "Reply to 'price' comments with booking link",
    trigger: "comment",
    keywords: ["price", "cost", "how much", "rate"],
    message: "Hey {first_name}! 👋 My 1:1 calls start at ₹800 for 15 min. You can pick a time that works for you here: creators.app/book",
    active: true,
    sent: 342,
    clicks: 128,
  },
  {
    id: "welcome",
    name: "Welcome new followers",
    trigger: "follower",
    keywords: [],
    message: "Hi {first_name}, thanks for the follow! 💜 I post editing tips every Tuesday and Friday. Reply 'guide' for my free Reels checklist.",
    active: true,
    sent: 1186,
    clicks: 214,
  },
  {
    id: "booking",
    name: "Auto-reply when booking request comes in",
    trigger: "story",
    keywords: ["book", "call", "collab"],
    message: "Thanks for reaching out, {first_name}! I read every request — you'll hear back from me within 48 hours. Booking link: creators.app/book",
    active: false,
    sent: 57,
    clicks: 19,
  },
];

const fmt = (n: number) => n.toLocaleString("en-IN");
const PREVIEW_NAME = "Priya";
const renderMsg = (msg: string) => msg.split("{first_name}").join(PREVIEW_NAME);

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export function DmAutomationPage() {
  const toast = useToast();
  const [items, setItems] = useState<Automation[]>(INITIAL);
  const [editing, setEditing] = useState<Automation | "new" | null>(null);
  const [deleting, setDeleting] = useState<Automation | null>(null);
  const seq = useRef(0);

  const active = items.filter((a) => a.active);
  const sent = active.reduce((s, a) => s + a.sent, 0);
  const clicks = active.reduce((s, a) => s + a.clicks, 0);
  const ctr = sent ? Math.round((clicks / sent) * 1000) / 10 : 0;

  const toggle = (a: Automation) => {
    setItems((list) => list.map((x) => (x.id === a.id ? { ...x, active: !x.active } : x)));
    toast(a.active ? `Paused · “${a.name}”` : `Live · “${a.name}” is replying again`, a.active ? "dark" : "success");
  };

  const duplicate = (a: Automation) => {
    const copy: Automation = { ...a, id: `${a.id}-copy-${++seq.current}`, name: `${a.name} (copy)`, active: false, sent: 0, clicks: 0 };
    setItems((list) => {
      const i = list.findIndex((x) => x.id === a.id);
      return [...list.slice(0, i + 1), copy, ...list.slice(i + 1)];
    });
    toast("Duplicated · the copy stays paused until you turn it on", "dark");
  };

  const save = (data: Omit<Automation, "id" | "active" | "sent" | "clicks">) => {
    if (editing && editing !== "new") {
      setItems((list) => list.map((x) => (x.id === editing.id ? { ...x, ...data } : x)));
      toast("Changes saved");
    } else {
      setItems((list) => [{ ...data, id: `auto-${++seq.current}`, active: true, sent: 0, clicks: 0 }, ...list]);
      toast("Automation created · it's live now");
    }
    setEditing(null);
  };

  const stats = [
    {
      label: "Active automations",
      icon: Zap,
      value: String(active.length),
      foot: items.length - active.length > 0 ? `${items.length - active.length} paused` : "All automations are on",
    },
    { label: "DMs sent this week", icon: Send, value: fmt(sent), foot: "From active automations" },
    { label: "Link clicks", icon: MousePointerClick, value: fmt(clicks), foot: `${ctr}% click-through rate` },
  ];

  return (
    <div className="px-8 pb-10 pt-9">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-semibold tracking-[-0.015em] text-ink">DM Automation</h1>
          <p className="mt-1 text-[14px] text-muted">Reply to comments, new followers and story replies automatically — in your words.</p>
        </div>
        <Button onClick={() => setEditing("new")} className="shrink-0">
          <Plus className="size-4" /> New automation
        </Button>
      </div>

      {/* stats */}
      <div className="mt-6 grid grid-cols-3 gap-4 border-b border-line pb-6">
        {stats.map((s) => (
          <div key={s.label} className="rounded-[14px] border border-line p-2.5">
            <div className="rounded-[10px] bg-[#f4f4f5] px-3 py-2.5">
              <p className="flex items-center gap-1.5 text-[13px] text-muted">
                <s.icon className="size-3.5 text-brand" /> {s.label}
              </p>
              <p className="mt-1 text-[18px] font-semibold tabular-nums text-ink">{s.value}</p>
            </div>
            <p className="mt-3 px-1 pb-0.5 text-[13px] text-muted">{s.foot}</p>
          </div>
        ))}
      </div>

      {/* list */}
      <div className="mt-6 flex items-center justify-between">
        <p className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.1em] text-muted">
          Your automations
          <span className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-soft px-1 text-[10px] font-semibold text-ink-2">
            {items.length}
          </span>
        </p>
        <p className="text-[12px] text-subtle">
          <code className="rounded bg-soft px-1 py-px font-mono text-[11px] text-ink-2">{"{first_name}"}</code> is replaced with each
          person&apos;s name.
        </p>
      </div>

      <div className="mt-3 space-y-3">
        {items.length === 0 && (
          <div className="grid place-items-center rounded-[14px] border border-dashed border-line px-6 py-12 text-center">
            <div>
              <span className="mx-auto grid size-10 place-items-center rounded-full bg-soft text-ink-2">
                <Zap className="size-[18px]" />
              </span>
              <p className="mt-3 text-[14px] font-medium text-ink">No automations yet</p>
              <p className="mt-1 text-[13px] text-muted">Set one up to answer common DMs while you&apos;re creating.</p>
              <Button size="sm" className="mt-4" onClick={() => setEditing("new")}>
                <Plus className="size-3.5" /> New automation
              </Button>
            </div>
          </div>
        )}
        {items.map((a) => (
          <AutomationCard
            key={a.id}
            a={a}
            onToggle={() => toggle(a)}
            onEdit={() => setEditing(a)}
            onDuplicate={() => duplicate(a)}
            onDelete={() => setDeleting(a)}
          />
        ))}
      </div>

      {editing && (
        <AutomationModal initial={editing === "new" ? null : editing} onClose={() => setEditing(null)} onSave={save} />
      )}
      {deleting && (
        <DeleteModal
          a={deleting}
          onClose={() => setDeleting(null)}
          onConfirm={() => {
            setItems((list) => list.filter((x) => x.id !== deleting.id));
            setDeleting(null);
            toast("Automation deleted", "dark");
          }}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Switch({ checked, onChange, label }: { checked: boolean; onChange: () => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={cn(
        "relative h-[22px] w-[38px] shrink-0 rounded-full transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
        checked ? "bg-success" : "bg-[#d4d4d8] hover:bg-[#c4c4c8]",
      )}
    >
      <span
        className={cn(
          "absolute left-[3px] top-[3px] size-4 rounded-full bg-white shadow-[0_1px_2px_rgba(0,0,0,0.2)] transition-transform",
          checked && "translate-x-4",
        )}
      />
    </button>
  );
}

function IconAction({ label, onClick, children, danger }: { label: string; onClick: () => void; children: React.ReactNode; danger?: boolean }) {
  return (
    <Tooltip label={label}>
      <button
        type="button"
        aria-label={label}
        onClick={onClick}
        className={cn(
          "grid size-8 place-items-center rounded-md text-muted transition-colors cursor-pointer",
          danger ? "hover:bg-danger-soft hover:text-danger" : "hover:bg-soft hover:text-ink",
        )}
      >
        {children}
      </button>
    </Tooltip>
  );
}

function Chip({ children, onRemove }: { children: string; onRemove?: () => void }) {
  return (
    <span className={cn("inline-flex h-6 items-center gap-1 rounded-full border border-line bg-white pl-2.5 text-[12px] text-ink-2", onRemove ? "pr-1" : "pr-2.5")}>
      {children}
      {onRemove && (
        <button
          type="button"
          aria-label={`Remove ${children}`}
          onClick={onRemove}
          className="grid size-4 place-items-center rounded-full text-subtle hover:bg-soft hover:text-ink cursor-pointer"
        >
          <X className="size-3" />
        </button>
      )}
    </span>
  );
}

function AutomationCard({
  a,
  onToggle,
  onEdit,
  onDuplicate,
  onDelete,
}: {
  a: Automation;
  onToggle: () => void;
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const T = TRIGGERS[a.trigger];
  return (
    <div className={cn("rounded-[14px] border border-line bg-white p-4 transition-colors", !a.active && "bg-[#fcfcfc]")}>
      <div className="flex items-start gap-3.5">
        <span
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-[10px] transition-colors",
            a.active ? "bg-[#f1edff] text-brand" : "bg-soft text-subtle",
          )}
        >
          <T.icon className="size-4" />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className={cn("truncate text-[14px] font-semibold", a.active ? "text-ink" : "text-ink-2")}>{a.name}</p>
            {a.active ? (
              <span className="flex shrink-0 items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-medium text-success">
                <span className="size-1.5 rounded-full bg-success" /> Live
              </span>
            ) : (
              <span className="shrink-0 rounded-full bg-soft px-2 py-0.5 text-[11px] font-medium text-muted">Paused</span>
            )}
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[12px] text-muted">
            <span>{a.trigger === "story" && a.keywords.length === 0 ? "Any story reply" : T.short}</span>
            {a.trigger !== "follower" && a.keywords.map((k) => <Chip key={k}>{k}</Chip>)}
          </div>

          <p className="mt-2.5 line-clamp-2 max-w-[680px] rounded-[12px] rounded-tl-[4px] bg-soft px-3 py-2 text-[13px] leading-[19px] text-ink-2">
            {renderMsg(a.message)}
          </p>

          <div className="mt-3 flex items-center justify-between gap-3">
            <p className="flex items-center gap-3 text-[12px] text-muted">
              <span className="flex items-center gap-1.5">
                <Send className="size-3" /> <span className="font-medium tabular-nums text-ink-2">{fmt(a.sent)}</span> sent this week
              </span>
              <span className="size-[3px] rounded-full bg-subtle" />
              <span className="flex items-center gap-1.5">
                <MousePointerClick className="size-3" /> <span className="font-medium tabular-nums text-ink-2">{fmt(a.clicks)}</span> link clicks
              </span>
            </p>
            <div className="-my-1 -mr-1 flex items-center gap-0.5">
              <IconAction label="Edit" onClick={onEdit}>
                <Pencil className="size-3.5" />
              </IconAction>
              <IconAction label="Duplicate" onClick={onDuplicate}>
                <Copy className="size-3.5" />
              </IconAction>
              <IconAction label="Delete" onClick={onDelete} danger>
                <Trash2 className="size-3.5" />
              </IconAction>
            </div>
          </div>
        </div>

        <Switch checked={a.active} onChange={onToggle} label={a.active ? `Pause ${a.name}` : `Turn on ${a.name}`} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Create / edit modal                                                 */
/* ------------------------------------------------------------------ */

const MAX_MSG = 500;
const fieldBase =
  "w-full rounded-[10px] border bg-white text-[14px] text-ink outline-none transition-[border,box-shadow] placeholder:text-subtle";
const fieldState = (error?: boolean) =>
  error
    ? "border-danger focus:shadow-[0_0_0_3px_rgba(229,72,77,0.15)]"
    : "border-line focus:border-ink focus:shadow-[0_0_0_3px_rgba(15,15,16,0.06)]";

function FieldError({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-1.5 flex items-center gap-1.5 text-[12px] text-danger">
      <AlertTriangle className="size-3.5 shrink-0 text-danger" strokeWidth={1.75} /> {children}
    </p>
  );
}

type Errors = Partial<Record<"name" | "keywords" | "message", string>>;

function AutomationModal({
  initial,
  onClose,
  onSave,
}: {
  initial: Automation | null;
  onClose: () => void;
  onSave: (data: Omit<Automation, "id" | "active" | "sent" | "clicks">) => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [trigger, setTrigger] = useState<Trigger>(initial?.trigger ?? "comment");
  const [keywords, setKeywords] = useState<string[]>(initial?.keywords ?? []);
  const [kwInput, setKwInput] = useState("");
  const [message, setMessage] = useState(initial?.message ?? "");
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const msgRef = useRef<HTMLTextAreaElement>(null);

  const usesKeywords = trigger !== "follower";

  const addKeyword = (raw: string) => {
    const k = raw.trim().replace(/,$/, "").trim().toLowerCase();
    if (!k) return;
    setKeywords((ks) => (ks.includes(k) ? ks : [...ks, k]));
    setKwInput("");
    setErrors((e) => ({ ...e, keywords: undefined }));
  };

  const insertName = () => {
    const el = msgRef.current;
    const token = "{first_name}";
    const start = el?.selectionStart ?? message.length;
    const end = el?.selectionEnd ?? message.length;
    const next = (message.slice(0, start) + token + message.slice(end)).slice(0, MAX_MSG);
    setMessage(next);
    setErrors((e) => ({ ...e, message: undefined }));
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(start + token.length, start + token.length);
    });
  };

  const submit = () => {
    // a keyword still sitting in the input counts
    const pending = kwInput.trim().toLowerCase();
    const finalKeywords = usesKeywords ? (pending && !keywords.includes(pending) ? [...keywords, pending] : keywords) : [];
    const e: Errors = {};
    if (!name.trim()) e.name = "Give this automation a name.";
    if (trigger === "comment" && finalKeywords.length === 0) e.keywords = "Add at least one keyword to listen for.";
    if (!message.trim()) e.message = "Write the message people will receive.";
    setErrors(e);
    if (Object.keys(e).length) return;
    setKeywords(finalKeywords);
    setKwInput("");
    setLoading(true);
    setTimeout(() => onSave({ name: name.trim(), trigger, keywords: finalKeywords, message: message.trim() }), 500);
  };

  const preview = renderMsg(message.trim());
  const sampleKeyword = keywords[0] ?? (kwInput.trim() || (trigger === "story" ? "🔥" : "…"));

  return (
    <Modal open onClose={onClose} className="max-w-[780px]">
      <div className="flex items-start justify-between px-6 pt-6">
        <div>
          <h2 className="text-[18px] font-semibold text-ink">{initial ? "Edit automation" : "New automation"}</h2>
          <p className="mt-1 text-[13px] text-muted">Choose what triggers it and what people get in their DMs.</p>
        </div>
        <CloseButton onClick={onClose} className="-mr-1" />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_260px] gap-6 px-6 pt-5">
        <div className="space-y-4">
          {/* name */}
          <div>
            <label htmlFor="auto-name" className="text-[13px] font-medium text-ink-2">
              Name
            </label>
            <input
              id="auto-name"
              value={name}
              maxLength={80}
              autoFocus
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors((x) => ({ ...x, name: undefined }));
              }}
              placeholder="e.g. Send booking link to 'price' comments"
              aria-invalid={!!errors.name}
              className={cn(fieldBase, fieldState(!!errors.name), "mt-1.5 h-10 px-3.5")}
            />
            {errors.name && <FieldError>{errors.name}</FieldError>}
          </div>

          {/* trigger */}
          <div>
            <label htmlFor="auto-trigger" className="text-[13px] font-medium text-ink-2">
              Trigger
            </label>
            <div className="relative mt-1.5">
              <select
                id="auto-trigger"
                value={trigger}
                onChange={(e) => {
                  setTrigger(e.target.value as Trigger);
                  setErrors((x) => ({ ...x, keywords: undefined }));
                }}
                className={cn(fieldBase, fieldState(), "h-10 appearance-none pl-3.5 pr-9 cursor-pointer")}
              >
                {(Object.keys(TRIGGERS) as Trigger[]).map((t) => (
                  <option key={t} value={t}>
                    {TRIGGERS[t].label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            </div>
            <p className="mt-1.5 text-[12px] leading-[18px] text-muted">{TRIGGERS[trigger].help}</p>
          </div>

          {/* keywords */}
          {usesKeywords && (
            <div>
              <p className="text-[13px] font-medium text-ink-2">
                Keywords {trigger === "story" && <span className="font-normal text-subtle">(optional)</span>}
              </p>
              <div
                onClick={(e) => (e.currentTarget.querySelector("input") as HTMLInputElement | null)?.focus()}
                className={cn(
                  "mt-1.5 flex min-h-10 flex-wrap items-center gap-1.5 rounded-[10px] border bg-white px-2 py-1.5 transition-[border,box-shadow] cursor-text",
                  errors.keywords
                    ? "border-danger focus-within:shadow-[0_0_0_3px_rgba(229,72,77,0.15)]"
                    : "border-line focus-within:border-ink focus-within:shadow-[0_0_0_3px_rgba(15,15,16,0.06)]",
                )}
              >
                {keywords.map((k) => (
                  <Chip key={k} onRemove={() => setKeywords((ks) => ks.filter((x) => x !== k))}>
                    {k}
                  </Chip>
                ))}
                <input
                  value={kwInput}
                  onChange={(e) => {
                    const v = e.target.value;
                    if (v.endsWith(",")) addKeyword(v);
                    else setKwInput(v);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addKeyword(kwInput);
                    } else if (e.key === "Backspace" && !kwInput && keywords.length) {
                      setKeywords((ks) => ks.slice(0, -1));
                    }
                  }}
                  onBlur={() => addKeyword(kwInput)}
                  placeholder={keywords.length ? "Add another…" : "Type a keyword and press Enter"}
                  aria-label="Add keyword"
                  aria-invalid={!!errors.keywords}
                  className="h-6 min-w-[140px] flex-1 bg-transparent px-1 text-[13px] text-ink outline-none placeholder:text-subtle"
                />
              </div>
              {errors.keywords ? (
                <FieldError>{errors.keywords}</FieldError>
              ) : (
                <p className="mt-1.5 text-[12px] text-muted">Not case-sensitive. Press Enter or comma to add.</p>
              )}
            </div>
          )}

          {/* message */}
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="auto-message" className="text-[13px] font-medium text-ink-2">
                Reply message
              </label>
              <button
                type="button"
                onClick={insertName}
                className="flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[12px] font-medium text-brand hover:bg-[#f1edff] cursor-pointer"
              >
                <Braces className="size-3" /> Insert first name
              </button>
            </div>
            <div className="relative mt-1.5">
              <textarea
                id="auto-message"
                ref={msgRef}
                value={message}
                maxLength={MAX_MSG}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (errors.message) setErrors((x) => ({ ...x, message: undefined }));
                }}
                placeholder="Hey {first_name}! Here's my booking link…"
                aria-invalid={!!errors.message}
                className={cn(fieldBase, fieldState(!!errors.message), "h-[112px] resize-none px-3.5 py-3 leading-5")}
              />
              <span className="absolute bottom-2.5 right-3 text-[11px] text-subtle">
                {message.length} / {MAX_MSG}
              </span>
            </div>
            {errors.message && <FieldError>{errors.message}</FieldError>}
          </div>
        </div>

        {/* live preview */}
        <div>
          <p className="text-[13px] font-medium text-ink-2">Preview</p>
          <div className="mt-1.5 flex h-[calc(100%-26px)] min-h-[300px] flex-col rounded-[14px] border border-line bg-[#fafafa]">
            <div className="flex items-center gap-2 border-b border-line px-3 py-2.5">
              <Avatar name={`${PREVIEW_NAME} Sharma`} size={24} />
              <div className="leading-tight">
                <p className="text-[12px] font-semibold text-ink">{PREVIEW_NAME} Sharma</p>
                <p className="text-[10px] text-muted">Instagram DM</p>
              </div>
            </div>
            <div className="flex flex-1 flex-col justify-end gap-2 p-3">
              {usesKeywords && (
                <p className="self-start rounded-[14px] rounded-bl-[4px] bg-white px-3 py-1.5 text-[12px] text-ink-2 shadow-[0_0_0_1px_var(--color-line)]">
                  {trigger === "story" ? "Replied to your story: " : "Commented: "}
                  <span className="font-medium text-ink">{sampleKeyword}</span>
                </p>
              )}
              {trigger === "follower" && (
                <p className="self-center text-[11px] text-subtle">{PREVIEW_NAME} started following you</p>
              )}
              <p
                className={cn(
                  "max-w-[92%] self-end whitespace-pre-wrap break-words rounded-[14px] rounded-br-[4px] px-3 py-2 text-[12px] leading-[17px]",
                  preview ? "bg-brand text-white" : "border border-dashed border-line bg-white text-subtle",
                )}
              >
                {preview || "Your message will appear here as you type."}
              </p>
              <p className="self-end text-[10px] text-subtle">Sent automatically</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-end gap-2 border-t border-line px-6 py-4">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button loading={loading} onClick={submit} className="min-w-[132px]">
          {initial ? "Save changes" : "Create automation"}
        </Button>
      </div>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */

function DeleteModal({ a, onClose, onConfirm }: { a: Automation; onClose: () => void; onConfirm: () => void }) {
  const [loading, setLoading] = useState(false);
  return (
    <Modal open onClose={onClose} className="max-w-[420px]">
      <div className="p-6">
        <span className="grid size-10 place-items-center rounded-full bg-danger-soft text-danger">
          <AlertTriangle className="size-5" />
        </span>
        <h2 className="mt-4 text-[18px] font-semibold text-ink">Delete this automation?</h2>
        <p className="mt-1.5 text-[13px] leading-5 text-muted">
          &ldquo;{a.name}&rdquo; will stop replying right away and its stats will be removed. This can&apos;t be undone.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>
            Keep it
          </Button>
          <Button
            variant="danger"
            loading={loading}
            onClick={() => {
              setLoading(true);
              setTimeout(onConfirm, 500);
            }}
          >
            Delete automation
          </Button>
        </div>
      </div>
    </Modal>
  );
}
