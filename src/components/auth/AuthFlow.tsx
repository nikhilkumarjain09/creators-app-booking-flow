"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, Smartphone } from "lucide-react";
import { Button } from "@/components/ui";
import {
  afterSignIn,
  checkEmail,
  resendOtp,
  sendPasswordReset,
  sendPhoneOtp,
  signInWithGoogle,
  signInWithPassword,
  signUp,
  verifyOtp,
  EMAIL_OTP_LENGTH,
} from "@/lib/auth-api";
import { supabase } from "@/lib/supabase";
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

import { STEPS, type Step } from "./steps";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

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

  // Where to go after any successful sign-in (password, OTP or Google).
  const finishAuth = async () => {
    const next = await afterSignIn();
    if (next === "profile") setStep("profile");
    else router.push(next);
  };

  // Already signed in (e.g. coming back from Google) → skip ahead.
  useEffect(() => {
    if (initialStep !== "signin") return;
    // Old-style /login?step=profile links → /login/profile
    const legacy = new URLSearchParams(window.location.search).get("step");
    if (legacy && legacy !== "signin" && STEPS.includes(legacy as Step)) {
      router.replace(`/login/${legacy}`);
      return;
    }
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) finishAuth();
    });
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
            onEmailContinue={(e, exists) => {
              setEmail(e);
              setStep(exists ? "password" : "create");
            }}
            onPhoneContinue={() => {
              setOtpTarget("phone");
              setStep("otp");
            }}
            onDemoSocial={finishAuth}
          />
        )}
        {step === "password" && (
          <PasswordStep
            email={email}
            onBack={() => setStep("signin")}
            onForgot={() => setStep("forgot")}
            onSuccess={finishAuth}
            onUnconfirmed={() => {
              setOtpTarget("email");
              setStep("otp");
            }}
          />
        )}
        {step === "create" && (
          <CreateStep
            email={email}
            onBack={() => setStep("signin")}
            onSuccess={() => {
              setOtpTarget("email");
              setStep("otp");
            }}
          />
        )}
        {step === "otp" && (
          <OtpStep
            label={otpTarget === "phone" ? formatPhone(phone) : email}
            target={otpTarget === "phone" ? { phone } : { email }}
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

function formatPhone(p: string) {
  const d = p.replace(/\D/g, "");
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
  onDemoSocial,
}: {
  mode: "email" | "phone";
  setMode: (m: "email" | "phone") => void;
  email: string;
  setEmail: (v: string) => void;
  phone: string;
  setPhone: (v: string) => void;
  onEmailContinue: (email: string, exists: boolean) => void;
  onPhoneContinue: () => void;
  onDemoSocial: () => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [socialError, setSocialError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const google = async () => {
    setSocialError(null);
    setGoogleLoading(true);
    const res = await signInWithGoogle();
    if (!res.ok) {
      setGoogleLoading(false);
      setSocialError(res.error);
    } else if (res.data === "demo") {
      setGoogleLoading(false);
      onDemoSocial();
    } // "redirect": browser is leaving for Google
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "email") {
      const v = email.trim();
      if (!EMAIL_RE.test(v)) {
        setError("Please enter a valid email address — e.g. name@example.com");
        return;
      }
      setLoading(true);
      const res = await checkEmail(v);
      setLoading(false);
      if (!res.ok) return setError(res.error);
      onEmailContinue(v, res.data);
    } else {
      const d = phone.replace(/\D/g, "");
      if (d.length < 10) {
        setError("Please enter a valid 10-digit mobile number.");
        return;
      }
      setLoading(true);
      const res = await sendPhoneOtp(phone);
      setLoading(false);
      if (!res.ok) return setError(res.error);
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
            {mode === "email" ? "Email" : "Mobile Number"}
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
            placeholder="Enter your email"
            value={email}
            error={!!error}
            onChange={(e) => {
              setEmail(e.target.value);
              setError(null);
            }}
          />
        ) : (
          <div className="flex gap-2">
            <span className="grid h-14 w-[76px] shrink-0 place-items-center rounded-[10px] border border-line text-[15px] text-ink-2">
              +91
            </span>
            <TextInput
              id="identity"
              inputMode="tel"
              autoComplete="tel-national"
              placeholder="98765 43210"
              value={phone}
              error={!!error}
              onChange={(e) => {
                setPhone(e.target.value.replace(/[^\d ]/g, "").slice(0, 11));
                setError(null);
              }}
            />
          </div>
        )}
        {error && <FieldError>{error}</FieldError>}

        <Button type="submit" size="lg" className="mt-5 w-full" disabled={!value.trim()} loading={loading}>
          {mode === "email" ? "Continue with Email" : "Send Code"}
        </Button>
      </form>

      <div className="h-px bg-line-2" />

      <div className="space-y-2.5 px-12 pb-10 pt-6">
        <Button variant="social" size="lg" className="h-11 w-full" onClick={google} loading={googleLoading}>
          {!googleLoading && <GoogleIcon />} Sign in with Google
        </Button>
        <Button
          variant="social"
          size="lg"
          className="h-11 w-full"
          onClick={() => (supabase ? setSocialError("Apple sign-in is coming soon. Use Google or email for now.") : onDemoSocial())}
        >
          <AppleIcon /> Sign in with Apple
        </Button>
        {socialError && <FieldError>{socialError}</FieldError>}
      </div>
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
  onUnconfirmed,
}: {
  email: string;
  onBack: () => void;
  onForgot: () => void;
  onSuccess: () => void;
  onUnconfirmed: () => void;
}) {
  const [pw, setPw] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <AuthCard className="max-w-[560px]">
      <form
        noValidate
        className="px-12 pb-10 pt-8"
        onSubmit={async (e) => {
          e.preventDefault();
          setLoading(true);
          const res = await signInWithPassword(email, pw);
          if (!res.ok) {
            setLoading(false);
            return setError(res.error);
          }
          if (res.data === "unconfirmed") onUnconfirmed();
          else onSuccess();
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
            error={!!error}
            onChange={(e) => {
              setPw(e.target.value);
              setError(null);
            }}
          />
          {error && <FieldError>{error}</FieldError>}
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
  const [error, setError] = useState<string | null>(null);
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
            setError("Password is too weak. Use at least 8 characters with a number or symbol.");
            return;
          }
          setLoading(true);
          const res = await signUp(email, pw);
          if (!res.ok) {
            setLoading(false);
            return setError(res.error);
          }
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
            error={!!error}
            onChange={(e) => {
              setPw(e.target.value);
              setError(null);
            }}
          />
          {error ? (
            <FieldError>{error}</FieldError>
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
          {loading ? "Creating account & sending code…" : "Create Account"}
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

function OtpStep({
  label,
  target,
  onBack,
  onSuccess,
}: {
  label: string;
  target: { email: string } | { phone: string };
  onBack: () => void;
  onSuccess: () => void;
}) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [seconds, setSeconds] = useState(30);
  const length = "email" in target ? EMAIL_OTP_LENGTH : 6;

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
          const res = await verifyOtp(target, code.replace(/\s/g, ""));
          if (!res.ok) {
            setLoading(false);
            return setError(res.error);
          }
          onSuccess();
        }}
      >
        <BackButton onClick={onBack} />
        <h2 className="text-[16px] font-semibold text-ink">Enter verification code</h2>
        <p className="mt-1 text-[14px] text-muted">
          We sent a {length}-digit code to <span className="font-medium text-ink-2">{label}</span>
        </p>

        <div className="mt-6">
          <OtpInput
            length={length}
            value={code}
            error={!!error}
            onChange={(v) => {
              setCode(v);
              setError(null);
            }}
          />
          {error && <FieldError>{error}</FieldError>}
        </div>

        <p className="mt-5 text-center text-[13px] text-muted">
          Didn&apos;t get a code?{" "}
          {seconds > 0 ? (
            <span>Resend in 0:{String(seconds).padStart(2, "0")}</span>
          ) : (
            <button
              type="button"
              onClick={async () => {
                setSeconds(30);
                setCode("");
                setError(null);
                const res = await resendOtp(target);
                if (!res.ok) setError(res.error);
              }}
              className="font-semibold text-ink hover:underline cursor-pointer"
            >
              Resend code
            </button>
          )}
        </p>

        <Button type="submit" size="lg" className="mt-5 w-full" disabled={code.replace(/\s/g, "").length < length} loading={loading}>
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
  const [error, setError] = useState<string | null>(null);
  return (
    <AuthCard className="max-w-[560px]">
      <div className="px-12 pb-10 pt-8">
        <BackButton onClick={onBack} />
        <EmailChip email={email} onEdit={onBack} />
        <h2 className="mt-7 text-[16px] font-semibold text-ink">Reset your password</h2>
        <p className="mt-1 text-[14px] text-muted">We&apos;ll email you a link to reset it.</p>
        <Button
          size="lg"
          className="mt-6 w-full"
          loading={loading}
          onClick={async () => {
            setLoading(true);
            const res = await sendPasswordReset(email);
            setLoading(false);
            if (!res.ok) return setError(res.error);
            onSent();
          }}
        >
          Send Reset Link
        </Button>
        {error && <FieldError>{error}</FieldError>}
      </div>
    </AuthCard>
  );
}

function InboxStep({ email, onBack }: { email: string; onBack: () => void }) {
  const [resent, setResent] = useState(false);
  return (
    <AuthCard className="max-w-[560px]">
      <div className="px-12 pb-10 pt-8">
        <BackButton onClick={onBack} />
        <EmailChip email={email} onEdit={onBack} />
        <h2 className="mt-7 text-[16px] font-semibold text-ink">Check your inbox</h2>
        <p className="mt-1 text-[14px] leading-6 text-muted">
          We&apos;ve sent a password reset link to <span className="font-medium text-ink-2">{email}</span>. It
          expires in 30 minutes.
        </p>
        <Button size="lg" className="mt-6 w-full" onClick={onBack}>
          Back to Log in
        </Button>
        <p className="mt-4 text-center text-[13px] text-muted">
          {resent ? (
            "Link resent. Check your spam folder too."
          ) : (
            <>
              Didn&apos;t get it?{" "}
              <button
                onClick={async () => {
                  await sendPasswordReset(email);
                  setResent(true);
                }}
                className="font-semibold text-ink hover:underline cursor-pointer"
              >
                Resend
              </button>
            </>
          )}
        </p>
      </div>
    </AuthCard>
  );
}
