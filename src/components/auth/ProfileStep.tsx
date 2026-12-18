"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertTriangle, ImageOff, Minus, Plus } from "lucide-react";
import { Button, cn, useScrollLock } from "@/components/ui";
import { loadProfileDraft, saveProfile } from "@/lib/auth-api";
import { AuthCard, FieldError, TextInput } from "./fields";

const MAX_BYTES = 5 * 1024 * 1024;

/* ------------------------------------------------------------------ */
/* 3f — Profile Completion                                             */
/* ------------------------------------------------------------------ */

export function ProfileStep({ email, onDone }: { email: string; onDone: () => void }) {
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [username, setUsername] = useState("");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [uploadFailed, setUploadFailed] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Prefill from the signed-in account (e.g. name and photo from Google).
  useEffect(() => {
    loadProfileDraft().then((d) => {
      if (!d) return;
      setFirst((v) => v || d.firstName);
      setLast((v) => v || d.lastName);
      setUsername((v) => v || d.username);
      setAvatar((v) => v || d.avatar);
    });
  }, []);

  const pickFile = () => fileRef.current?.click();

  const readFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const src = String(reader.result);
      // verify the image actually decodes, otherwise show "Upload failed"
      const img = new Image();
      img.onload = () => setCropSrc(src);
      img.onerror = () => setUploadFailed(file);
      img.src = src;
    };
    reader.onerror = () => setUploadFailed(file);
    reader.readAsDataURL(file);
  };

  const onFile = (file?: File) => {
    if (!file) return;
    setFileError(null);
    if (!/^image\/(png|jpe?g|webp|gif)$/.test(file.type)) {
      setFileError("That file type isn't supported. Upload a JPG or PNG.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setFileError("Image is too large. Upload a JPG or PNG under 5 MB.");
      return;
    }
    readFile(file);
  };

  const slug = username.trim().toLowerCase();
  const complete = first.trim() && last.trim() && slug;

  return (
    <>
      <AuthCard className="max-w-[440px]">
        <form
          noValidate
          className="px-10 pb-10 pt-10"
          onSubmit={async (e) => {
            e.preventDefault();
            setSaveError(null);
            if (!avatar) {
              setFileError("A profile photo is required");
              return;
            }
            if (slug.length < 2) {
              setUsernameError("Usernames need at least 2 characters.");
              return;
            }
            setLoading(true);
            const res = await saveProfile({ email, firstName: first.trim(), lastName: last.trim(), username: slug, avatar });
            if (!res.ok) {
              setLoading(false);
              if ("field" in res) {
                setUsernameError("This username is already taken.");
              setSuggestions(usernameIdeas(slug, last));
              } else setSaveError(res.error);
              return;
            }
            onDone();
          }}
        >
          <h1 className="text-center text-[24px] font-semibold tracking-[-0.015em] text-ink">Complete your profile</h1>
          <p className="mt-2 text-center text-[14px] text-muted">This is how fans will see you.</p>

          <div className="mt-6 flex flex-col items-center">
            <button
              type="button"
              onClick={pickFile}
              aria-label="Upload profile photo"
              className={cn(
                "relative size-[84px] rounded-full cursor-pointer",
                fileError ? "ring-2 ring-danger" : "",
              )}
            >
              {avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={avatar} alt="Profile" className="size-full rounded-full object-cover" />
              ) : (
                <span className={cn("grid size-full place-items-center rounded-full", "bg-[#d9d9d9]")}>
                  {/* Figma: outline person (round head + closed rounded body) */}
                  <svg
                    viewBox="0 0 24 24"
                    className={cn("size-[34px]", "text-[#808080]")}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2.2}
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    <circle cx="12" cy="7.6" r="3.6" />
                    <path d="M5.2 20v-1.4a5 5 0 0 1 5-5h3.6a5 5 0 0 1 5 5V20z" />
                  </svg>
                </span>
              )}
              <span className="absolute bottom-0 right-0 grid size-[22px] place-items-center rounded-full bg-[#353241] text-white">
                <Plus className="size-3" strokeWidth={3.5} />
              </span>
            </button>
            <button type="button" onClick={pickFile} className="mt-2.5 text-[13px] font-medium text-ink-2 underline underline-offset-2 hover:text-ink cursor-pointer">
              {avatar ? "Replace Photo" : "Upload Photo"}
            </button>
            {fileError && (
              <p className="mt-2 flex items-center gap-1.5 text-center text-[12px] text-danger-ink">
                <AlertTriangle className="size-3.5 shrink-0 text-danger" strokeWidth={1.75} />
                {fileError}
              </p>
            )}
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="hidden"
              onChange={(e) => {
                onFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="first" className="mb-2 block text-[13px] font-medium text-ink-2">
                First Name
              </label>
              <TextInput id="first" autoComplete="given-name" placeholder="First name" value={first} onChange={(e) => setFirst(e.target.value)} />
            </div>
            <div>
              <label htmlFor="last" className="mb-2 block text-[13px] font-medium text-ink-2">
                Last Name
              </label>
              <TextInput id="last" autoComplete="family-name" placeholder="Last name" value={last} onChange={(e) => setLast(e.target.value)} />
            </div>
          </div>

          <div className="mt-4">
            <label htmlFor="username" className="mb-2 block text-[13px] font-medium text-ink-2">
              Username
            </label>
            <TextInput
              id="username"
              autoComplete="username"
              placeholder="Choose a username"
              value={username}
              error={!!usernameError}
              onChange={(e) => {
                setUsername(e.target.value.replace(/[^a-zA-Z0-9._]/g, "").slice(0, 30));
                setUsernameError(null);
                setSuggestions([]);
              }}
            />
            {usernameError ? (
              <>
                <p className="mt-2 flex items-center gap-1.5 text-[12px] text-danger-ink">
                  <AlertTriangle className="size-3.5 shrink-0 text-danger" strokeWidth={1.75} />
                  {usernameError}
                </p>
                {suggestions.length > 0 && (
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="text-[12px] text-muted">Try:</span>
                    {suggestions.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => {
                          setUsername(s);
                          setUsernameError(null);
                          setSuggestions([]);
                        }}
                        className="rounded-full bg-[#f1f0ec] px-2.5 py-1 text-[12px] text-ink-2 transition-colors hover:bg-[#e7e5df] cursor-pointer"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
                <p className="mt-3 text-center text-[13px] text-muted">creators.app/{slug || "username"}</p>
              </>
            ) : (
              <p className="mt-3 text-center text-[13px] text-muted">creators.app/{slug || "username"}</p>
            )}
          </div>

          <Button type="submit" size="lg" className="mt-5 w-full" disabled={!complete} loading={loading}>
            Continue
          </Button>
          {saveError && <FieldError>{saveError}</FieldError>}
        </form>
      </AuthCard>

      {cropSrc && (
        <CropModal
          src={cropSrc}
          onCancel={() => setCropSrc(null)}
          onSave={(url) => {
            setAvatar(url);
            setCropSrc(null);
          }}
        />
      )}
      {uploadFailed && (
        <UploadFailedModal
          onCancel={() => setUploadFailed(null)}
          onRetry={() => {
            setUploadFailed(null);
            pickFile();
          }}
        />
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 3f — Crop Photo (after upload)                                      */
/* ------------------------------------------------------------------ */

const VIEW = 300; // crop viewport (px)
const CIRCLE = 240; // crop circle diameter (px)

function CropModal({ src, onCancel, onSave }: { src: string; onCancel: () => void; onSave: (dataUrl: string) => void }) {
  useScrollLock();
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);

  useEffect(() => {
    const i = new Image();
    i.onload = () => setImg(i);
    i.src = src;
  }, [src]);

  // base scale so the image covers the crop circle
  const base = img ? Math.max(CIRCLE / img.width, CIRCLE / img.height) : 1;
  const w = img ? img.width * base * zoom : 0;
  const h = img ? img.height * base * zoom : 0;

  const clamp = useCallback(
    (p: { x: number; y: number }, z = zoom) => {
      if (!img) return p;
      const ww = img.width * base * z;
      const hh = img.height * base * z;
      const mx = Math.max(0, (ww - CIRCLE) / 2);
      const my = Math.max(0, (hh - CIRCLE) / 2);
      return { x: Math.min(mx, Math.max(-mx, p.x)), y: Math.min(my, Math.max(-my, p.y)) };
    },
    [img, base, zoom],
  );

  const setZoomClamped = (z: number) => {
    const nz = Math.min(3, Math.max(1, z));
    setZoom(nz);
    setPos((p) => clamp(p, nz));
  };

  const save = () => {
    if (!img) return;
    const out = 400;
    const canvas = document.createElement("canvas");
    canvas.width = out;
    canvas.height = out;
    const ctx = canvas.getContext("2d")!;
    const scale = base * zoom; // image px -> screen px
    // circle top-left in image coordinates
    const sx = (w / 2 - pos.x - CIRCLE / 2) / scale;
    const sy = (h / 2 - pos.y - CIRCLE / 2) / scale;
    const sSize = CIRCLE / scale;
    ctx.drawImage(img, sx, sy, sSize, sSize, 0, 0, out, out);
    onSave(canvas.toDataURL("image/jpeg", 0.9));
  };

  return (
    <div className="fixed inset-0 z-50 flex overflow-y-auto overscroll-contain bg-black/30 p-4 animate-fade-in">
      <div className="m-auto w-full max-w-[380px] rounded-[20px] bg-white p-6 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.3)] animate-pop-in">
        <h2 className="text-center text-[17px] font-semibold text-ink">Crop your profile</h2>
        <p className="mt-1 text-center text-[13px] text-muted">Drag to reposition. Scroll or use the slider to zoom.</p>

        <div
          className="relative mx-auto mt-5 overflow-hidden rounded-xl bg-ink touch-none select-none cursor-grab active:cursor-grabbing"
          style={{ width: VIEW, height: VIEW }}
          onPointerDown={(e) => {
            (e.target as HTMLElement).setPointerCapture(e.pointerId);
            drag.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y };
          }}
          onPointerMove={(e) => {
            if (!drag.current) return;
            setPos(clamp({ x: drag.current.px + e.clientX - drag.current.x, y: drag.current.py + e.clientY - drag.current.y }));
          }}
          onPointerUp={() => (drag.current = null)}
          onWheel={(e) => setZoomClamped(zoom - e.deltaY * 0.0015)}
        >
          {img && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={src}
              alt=""
              draggable={false}
              className="pointer-events-none absolute left-1/2 top-1/2 max-w-none"
              style={{ width: w, height: h, transform: `translate(calc(-50% + ${pos.x}px), calc(-50% + ${pos.y}px))` }}
            />
          )}
          {/* mask with circular hole */}
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 rounded-full"
            style={{
              width: CIRCLE,
              height: CIRCLE,
              transform: "translate(-50%,-50%)",
              boxShadow: "0 0 0 999px rgba(0,0,0,0.55)",
              outline: "2px solid rgba(255,255,255,0.9)",
            }}
          />
        </div>

        <div className="mt-5 flex items-center gap-3 px-1">
          <button onClick={() => setZoomClamped(zoom - 0.2)} aria-label="Zoom out" className="text-muted hover:text-ink cursor-pointer">
            <Minus className="size-4" />
          </button>
          <input
            type="range"
            min={1}
            max={3}
            step={0.01}
            value={zoom}
            aria-label="Zoom"
            onChange={(e) => setZoomClamped(Number(e.target.value))}
            className="h-1 flex-1 cursor-pointer accent-[#0f0f10]"
          />
          <button onClick={() => setZoomClamped(zoom + 0.2)} aria-label="Zoom in" className="text-muted hover:text-ink cursor-pointer">
            <Plus className="size-4" />
          </button>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button onClick={save} disabled={!img}>
            Save Photo
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3f — Crop Photo (Upload Failed)                                     */
/* ------------------------------------------------------------------ */

function UploadFailedModal({ onCancel, onRetry }: { onCancel: () => void; onRetry: () => void }) {
  useScrollLock();
  return (
    <div className="fixed inset-0 z-50 flex overflow-y-auto overscroll-contain bg-black/30 p-4 animate-fade-in">
      <div className="m-auto w-full max-w-[380px] rounded-[20px] bg-white p-6 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.3)] animate-pop-in">
        <h2 className="text-center text-[17px] font-semibold text-ink">Upload failed</h2>
        <p className="mt-1 text-center text-[13px] text-muted">We couldn&apos;t read that image. Check the file and try again.</p>
        <div className="mx-auto mt-5 grid h-[300px] w-full place-items-center rounded-xl bg-[#f4f4f5]">
          <div className="flex flex-col items-center gap-2 text-muted">
            <ImageOff className="size-7" />
            <span className="text-[13px]">Upload failed</span>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Button variant="secondary" onClick={onCancel}>
            Cancel
          </Button>
          <Button onClick={onRetry}>Try Again</Button>
        </div>
      </div>
    </div>
  );
}

/** Free alternatives shown under "This username is already taken." (Figma: aanya.kapoor · aanya_k · itsaanya) */
function usernameIdeas(slug: string, last: string) {
  const l = last.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
  return [l ? `${slug}.${l}` : `${slug}.creator`, l ? `${slug}_${l[0]}` : `${slug}_1`, `its${slug}`];
}
