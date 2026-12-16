"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock3, Link2, Mail, ShieldCheck, Smartphone } from "lucide-react";
import { Button, CloseButton, Modal } from "@/components/ui";
import { updateProfile } from "@/lib/store";
import {
  AppleIcon,
  AuthBackdrop,
  AuthCard,
  BackButton,
  EmailChip,
  FieldError,
  GoogleIcon,
  OtpInput,
  PasswordInput,
  TextInput,
} from "./fields";
import { ProfileStep } from "./ProfileStep";

/* ------------------------------------------------------------------ */
/* Demo rules (no backend): documented in README                       */
/* ------------------------------------------------------------------ */
export const DEMO = {
  existingEmails: ["aanya@example.com", "demo@creators.app"],
  password: "password123",
  otp: "123456",
};

import { STEPS, type Step } from "./steps";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Next keeps a left page alive in the background, so without this the flow would reopen
 * where it was closed (wrong step, mid-exit animation). Hiding runs effect cleanup → fresh key.
 */
export function AuthFlow({ initialStep = "signin" }: { initialStep?: Step }) {
  const [visit, setVisit] = useState(0);
  useEffect(() => () => setVisit((v) => v + 1), []);
  return <AuthFlowSteps key={visit} initialStep={initialStep} />;
}

function AuthFlowSteps({ initialStep }: { initialStep: Step }) {
  const router = useRouter();
  const [step, setStep] = useState<Step>(initialStep);
  const [mode, setMode] = useState<"email" | "phone">("email");
  const [email, setEmail] = useState(initialStep === "signin" ? "" : "aanya@example.com");
  const [phone, setPhone] = useState("");
  const [otpTarget, setOtpTarget] = useState<"phone" | "email">("phone");

  const finishAuth = () => setStep("profile");

  // Old-style /login?step=profile links → /login/profile
  useEffect(() => {
    if (initialStep !== "signin") return;
    const legacy = new URLSearchParams(window.location.search).get("step");
    if (legacy && legacy !== "signin" && STEPS.includes(legacy as Step)) router.replace(`/login/${legacy}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AuthBackdrop>
        {step === "signin" && (
          <SignInStep
            mode={mode}
            setMode={setMode}
            email={email}
            setEmail={setEmail}
            phone={phone}
            setPhone={setPhone}
            onEmailContinue={(e) => {
              setEmail(e);
              setStep(DEMO.existingEmails.includes(e.toLowerCase()) ? "password" : "create");
            }}
            onPhoneContinue={() => {
              setOtpTarget("phone");
              setStep("otp");
            }}
            onSocial={finishAuth}
          />
        )}
        {step === "password" && (
          <PasswordStep
            email={email}
            onBack={() => setStep("signin")}
            onForgot={() => setStep("forgot")}
            onSuccess={() => router.push("/bookings")}
          />
        )}
        {step === "create" && (
          <CreateStep
            email={email}
            onBack={() => setStep("signin")}
            onSuccess={() => {
              updateProfile({ email });
              setOtpTarget("email");
              setStep("otp");
            }}
          />
        )}
        {step === "otp" && (
          <OtpStep
            target={otpTarget === "phone" ? formatPhone(phone) : email}
            onBack={() => setStep(otpTarget === "phone" ? "signin" : "create")}
            onSuccess={finishAuth}
          />
        )}
        {step === "forgot" && (
          <ForgotStep email={email} onBack={() => setStep("password")} onSent={() => setStep("inbox")} />
        )}
        {step === "inbox" && <InboxStep email={email} onBack={() => setStep("password")} />}
        {step === "profile" && <ProfileStep email={email} onDone={() => router.push("/onboarding/website")} />}
    </AuthBackdrop>
  );
}

/** The 10 national digits of an Indian mobile number typed as "98765…", "+91 98765…" or "091…". */
function mobileDigits(v: string) {
  let d = v.replace(/\D/g, "");
  if (v.trim().startsWith("+91") || (d.length > 10 && d.startsWith("91")))
    d = d.slice(2);
  return d.replace(/^0+/, "").slice(0, 10);
}

/** Live input formatting → "+91 98765 43210" (empty stays empty so the placeholder shows). */
function formatIndianMobile(v: string) {
  const d = mobileDigits(v);
  if (!d) return "";
  return `+91 ${d.slice(0, 5)}${d.length > 5 ? " " + d.slice(5) : ""}`;
}

function formatPhone(p: string) {
  const d = mobileDigits(p);
  if (d.length === 10) return `+91 ${d.slice(0, 5)} ${d.slice(5)}`;
  return p.trim() || "+91 98765 43210";
}

/* ------------------------------------------------------------------ */
/* 3a — Sign in or Sign up                                             */
/* ------------------------------------------------------------------ */

function SignInStep({
  mode,
  setMode,
  email,
  setEmail,
  phone,
  setPhone,
  onEmailContinue,
  onPhoneContinue,
  onSocial,
}: {
  mode: "email" | "phone";
  setMode: (m: "email" | "phone") => void;
  email: string;
  setEmail: (v: string) => void;
  phone: string;
  setPhone: (v: string) => void;
  onEmailContinue: (email: string) => void;
  onPhoneContinue: () => void;
  onSocial: () => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [soonProvider, setSoonProvider] = useState<"apple" | "google" | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "email") {
      const v = email.trim();
      if (!EMAIL_RE.test(v)) {
        setError("Please enter a valid email address — e.g. name@example.com");
        return;
      }
      setLoading(true);
      await wait(500);
      onEmailContinue(v);
    } else {
      const d = mobileDigits(phone);
      if (d.length < 10) {
        setError("Please enter a valid 10-digit mobile number.");
        return;
      }
      setLoading(true);
      await wait(500);
      onPhoneContinue();
    }
  };

  const value = mode === "email" ? email : phone;

  return (
    <AuthCard className="max-w-[560px]">
      <form onSubmit={submit} noValidate className="px-12 pb-8 pt-10">
        <div className="checker mx-auto size-[72px] rounded-full" />
        <h1 className="mt-6 text-center text-[20px] font-semibold tracking-[-0.01em] text-ink">
          Welcome to Creators.app
        </h1>
        <p className="mt-1.5 text-center text-[15px] text-muted">Please sign in or sign up below.</p>

        <div className="mt-9 mb-2.5 flex items-center justify-between">
          <label htmlFor="identity" className="text-[14px] font-medium text-ink-2">
            {mode === "email" ? "Email" : "Mobile number"}
          </label>
          <button
            type="button"
            onClick={() => {
              setMode(mode === "email" ? "phone" : "email");
              setError(null);
            }}
            className="flex items-center gap-1.5 text-[14px] font-medium text-ink-2 hover:text-ink cursor-pointer"
          >
            {mode === "email" ? <Smartphone className="size-4" /> : <Mail className="size-4" />}
            {mode === "email" ? "Use Mobile Number" : "Use Email"}
          </button>
        </div>

        {mode === "email" ? (
          <TextInput
            id="identity"
            type="email"
            autoComplete="email"
            placeholder="you@email.com"
            value={email}
            error={!!error}
            onChange={(e) => {
              setEmail(e.target.value);
              setError(null);
            }}
          />
        ) : (
          <TextInput
            id="identity"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="+91 00000 00000"
            value={phone}
            error={!!error}
            onChange={(e) => {
              setPhone(formatIndianMobile(e.target.value));
              setError(null);
            }}
          />
        )}
        {error && <FieldError>{error}</FieldError>}

        <Button type="submit" size="lg" className="mt-5 w-full" disabled={!value.trim()} loading={loading}>
          {mode === "email" ? "Continue with Email" : "Send Code"}
        </Button>
      </form>

      {mode === "email" && (
        <>
          <div className="h-px bg-line-2" />
          <div className="space-y-2.5 px-12 pb-10 pt-6">
            <Button variant="social" size="lg" className="h-11 w-full" onClick={onSocial}>
              <GoogleIcon /> Sign in with Google
            </Button>
            <Button variant="social" size="lg" className="h-11 w-full" onClick={() => setSoonProvider("apple")}>
              <AppleIcon /> Sign in with Apple
            </Button>
          </div>
        </>
      )}
      <ProviderComingSoonModal
        provider={soonProvider}
        onClose={() => setSoonProvider(null)}
        onUseEmail={() => {
          setSoonProvider(null);
          setMode("email");
          requestAnimationFrame(() => document.querySelector<HTMLInputElement>('input[type="email"]')?.focus());
        }}
      />
    </AuthCard>
  );
}

/* ------------------------------------------------------------------ */
/* 3b — Continue with Email (existing account)                         */
/* ------------------------------------------------------------------ */

function PasswordStep({
  email,
  onBack,
  onForgot,
  onSuccess,
}: {
  email: string;
  onBack: () => void;
  onForgot: () => void;
  onSuccess: () => void;
}) {
  const [pw, setPw] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  return (
    <AuthCard className="max-w-[560px]">
      <form
        noValidate
        className="px-12 pb-10 pt-8"
        onSubmit={async (e) => {
          e.preventDefault();
          setLoading(true);
          await wait(600);
          setLoading(false);
          if (pw === DEMO.password) onSuccess();
          else setError(true);
        }}
      >
        <BackButton onClick={onBack} />
        <EmailChip email={email} onEdit={onBack} />

        <h2 className="mt-7 text-[16px] font-semibold text-ink">Enter your password</h2>
        <p className="mt-1 text-[14px] text-muted">Welcome back! Enter your password to continue.</p>

        <div className="mt-5">
          <PasswordInput
            autoFocus
            autoComplete="current-password"
            placeholder="Enter your password"
            value={pw}
            error={error}
            onChange={(e) => {
              setPw(e.target.value);
              setError(false);
            }}
          />
          {error && <FieldError>Incorrect password. Try again or reset it.</FieldError>}
        </div>

        <div className="mt-3 flex justify-end">
          <button type="button" onClick={onForgot} className="text-[13px] font-semibold text-ink hover:underline cursor-pointer">
            Forgot password?
          </button>
        </div>

        <Button type="submit" size="lg" className="mt-5 w-full" disabled={!pw} loading={loading}>
          Log in
        </Button>
      </form>
    </AuthCard>
  );
}

/* ------------------------------------------------------------------ */
/* 3c — Continue with Email (new account)                              */
/* ------------------------------------------------------------------ */

function passwordStrength(pw: string) {
  const long = pw.length >= 8;
  const hasNum = /[\d\W_]/.test(pw);
  return { ok: long && hasNum, long, hasNum };
}

function CreateStep({ email, onBack, onSuccess }: { email: string; onBack: () => void; onSuccess: () => void }) {
  const [pw, setPw] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const s = passwordStrength(pw);

  return (
    <AuthCard className="max-w-[560px]">
      <form
        noValidate
        className="px-12 pb-10 pt-8"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!s.ok) {
            setError(true);
            return;
          }
          setLoading(true);
          await wait(600);
          onSuccess();
        }}
      >
        <BackButton onClick={onBack} />
        <EmailChip email={email} onEdit={onBack} />

        <h2 className="mt-7 text-[16px] font-semibold text-ink">Create a password</h2>
        <p className="mt-1 text-[14px] text-muted">You&apos;re creating a new Creators.app account.</p>

        <div className="mt-5">
          <PasswordInput
            autoFocus
            autoComplete="new-password"
            placeholder="Create password"
            value={pw}
            error={error}
            onChange={(e) => {
              setPw(e.target.value);
              setError(false);
            }}
          />
          {error ? (
            <FieldError>Password is too weak. Use at least 8 characters with a number or symbol.</FieldError>
          ) : (
            <p className="mt-2 text-[13px] text-muted">Use 8+ characters with a number or symbol.</p>
          )}
        </div>

        {pw && !error && (
          <div className="mt-3 flex gap-1.5" aria-hidden>
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className={`h-1 flex-1 rounded-full ${
                  i < (s.ok ? 3 : s.long || s.hasNum ? 2 : 1)
                    ? s.ok
                      ? "bg-success"
                      : "bg-[#f5a524]"
                    : "bg-line"
                }`}
              />
            ))}
          </div>
        )}

        <Button type="submit" size="lg" className="mt-6 w-full" disabled={!pw} loading={loading}>
          Create Account
        </Button>
        <p className="mt-4 text-center text-[12px] leading-5 text-muted">
          By continuing you agree to our <span className="underline">Terms</span> and{" "}
          <span className="underline">Privacy Policy</span>.
        </p>
      </form>
    </AuthCard>
  );
}

/* ------------------------------------------------------------------ */
/* 3e — OTP Verification                                               */
/* ------------------------------------------------------------------ */

function OtpStep({ target, onBack, onSuccess }: { target: string; onBack: () => void; onSuccess: () => void }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [seconds, setSeconds] = useState(30);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  return (
    <AuthCard className="max-w-[560px]">
      <form
        noValidate
        className="px-12 pb-10 pt-8"
        onSubmit={async (e) => {
          e.preventDefault();
          setLoading(true);
          await wait(600);
          setLoading(false);
          if (code === DEMO.otp) onSuccess();
          else setError(true);
        }}
      >
        <BackButton onClick={onBack} />
        <h2 className="text-[16px] font-semibold text-ink">Enter verification code</h2>
        <p className="mt-1 text-[14px] text-muted">
          We sent a 6-digit code to <span className="font-medium text-ink-2">{target}</span>
        </p>

        <div className="mt-6">
          <OtpInput
            value={code}
            error={error}
            onChange={(v) => {
              setCode(v);
              setError(false);
            }}
          />
          {error && <FieldError>That code didn&apos;t match. Check the latest code and try again.</FieldError>}
        </div>

        <p className="mt-5 text-center text-[13px] text-muted">
          Didn&apos;t get a code?{" "}
          {seconds > 0 ? (
            <span>Resend in 0:{String(seconds).padStart(2, "0")}</span>
          ) : (
            <button
              type="button"
              onClick={() => {
                setSeconds(30);
                setCode("");
                setError(false);
              }}
              className="font-semibold text-ink hover:underline cursor-pointer"
            >
              Resend code
            </button>
          )}
        </p>

        <Button type="submit" size="lg" className="mt-5 w-full" disabled={code.replace(/\s/g, "").length < 6} loading={loading}>
          Verify
        </Button>
      </form>
    </AuthCard>
  );
}

/* ------------------------------------------------------------------ */
/* Forgot password flow                                                */
/* ------------------------------------------------------------------ */

function ForgotStep({ email, onBack, onSent }: { email: string; onBack: () => void; onSent: () => void }) {
  const [loading, setLoading] = useState(false);
  return (
    <AuthCard className="max-w-[560px]">
      <div className="px-12 pb-10 pt-8">
        <BackButton onClick={onBack} />
        <EmailChip email={email} onEdit={onBack} />
        <h2 className="mt-7 text-[16px] font-semibold text-ink">Reset your password</h2>
        <p className="mt-1 text-[14px] text-muted">We&apos;ll send a reset link to the email above.</p>
        <Button
          size="lg"
          className="mt-6 w-full"
          loading={loading}
          onClick={async () => {
            setLoading(true);
            await wait(700);
            onSent();
          }}
        >
          Send Reset Link
        </Button>
      </div>
    </AuthCard>
  );
}

function InboxStep({ email, onBack }: { email: string; onBack: () => void }) {
  const [resent, setResent] = useState(false);
  const [resending, setResending] = useState(false);
  return (
    <AuthCard className="max-w-[560px]">
      <div className="px-12 pb-10 pt-8">
        <BackButton onClick={onBack} />
        <EmailChip email={email} onEdit={onBack} />
        <h2 className="mt-7 text-[16px] font-semibold text-ink">
          Check your inbox
        </h2>
        <p className="mt-1 text-[14px] leading-6 text-muted">
          We&apos;ve sent a password reset link to {email}
        </p>
        <Button size="lg" className="mt-6 w-full" onClick={onBack}>
          Back to Log In
        </Button>
        <p className="mt-4 text-left text-[13px] text-muted">
          {resent ? (
            "Link resent. Check your spam folder too."
          ) : (
            <>
              Didn&apos;t get it?{" "}
              <button
                type="button"
                disabled={resending}
                onClick={async () => {
                  setResending(true);
                  await wait(800);
                  setResending(false);
                  setResent(true);
                }}
                className="text-muted underline-offset-2 hover:text-ink hover:underline cursor-pointer disabled:cursor-default disabled:opacity-60"
              >
                {resending ? "Resending…" : "Resend link"}
              </button>
            </>
          )}
        </p>
      </div>
    </AuthCard>
  );
}

/* ------------------------------------------------------------------ */
/* Social sign-in that isn't available yet (Apple; Google until enabled) */
/* ------------------------------------------------------------------ */

const PROVIDERS = {
  apple: {
    name: "Apple",
    badge: "bg-ink text-white",
    icon: <AppleIcon className="size-7" />,
    body: "We’re finishing our Apple integration. Until it’s ready, continue with your email — you’ll be able to link your Apple ID to the same account later.",
  },
  google: {
    name: "Google",
    badge: "border border-line bg-white",
    icon: (
      <span className="scale-[1.5]">
        <GoogleIcon />
      </span>
    ),
    body: "Google sign-in is being set up for this workspace. Until it’s ready, continue with your email — you’ll be able to link your Google account to the same account later.",
  },
} as const;

function ProviderComingSoonModal({
  provider,
  onClose,
  onUseEmail,
}: {
  provider: keyof typeof PROVIDERS | null;
  onClose: () => void;
  onUseEmail: () => void;
}) {
  const p = PROVIDERS[provider ?? "apple"];
  return (
    <Modal
      open={provider !== null}
      onClose={onClose}
      className="max-w-[460px] p-7"
    >
      <CloseButton onClick={onClose} className="absolute right-4 top-4" />
      <div className="relative mx-auto w-fit">
        <span
          className={`grid size-14 place-items-center rounded-2xl shadow-[0_10px_24px_-10px_rgba(15,15,16,0.45)] ${p.badge}`}
        >
          {p.icon}
        </span>
        <span className="absolute -bottom-1.5 -right-1.5 grid size-6 place-items-center rounded-full border-2 border-white bg-brand text-white">
          <Clock3 className="size-3.5" strokeWidth={2.5} />
        </span>
      </div>
      <p className="mt-5 text-center text-[11px] font-semibold uppercase tracking-[0.12em] text-brand">
        Coming soon
      </p>
      <h2 className="mt-1.5 text-center text-[20px] font-semibold tracking-[-0.01em] text-ink">
        Sign in with {p.name}
      </h2>
      <p className="mx-auto mt-2 max-w-[330px] text-center text-[14px] leading-[21px] text-muted">
        {p.body}
      </p>
      <ul className="mt-5 space-y-2 rounded-xl border border-line bg-[#fafafa] p-3.5 text-[13px] text-ink-2">
        <li className="flex items-center gap-2.5">
          <ShieldCheck className="size-4 shrink-0 text-success" /> Your account,
          page and bookings stay the same
        </li>
        <li className="flex items-center gap-2.5">
          <Link2 className="size-4 shrink-0 text-muted" /> Link your {p.name}{" "}
          account once it&apos;s available
        </li>
      </ul>
      <div className="mt-6 flex gap-2.5">
        <Button variant="secondary" className="flex-1 whitespace-nowrap" onClick={onClose}>
          Got it
        </Button>
        <Button className="flex-[1.4] whitespace-nowrap" onClick={onUseEmail}>
          <Mail className="size-4 shrink-0" /> Continue with email
        </Button>
      </div>
    </Modal>
  );
}
