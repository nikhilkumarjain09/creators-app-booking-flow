import { AuthFlow } from "@/components/auth/AuthFlow";

export const metadata = { title: "Sign in · Creators.app" };

/** Fully static so the card renders once (no fallback → content swap). Other steps live at /login/[step]. */
export default function LoginPage() {
  return <AuthFlow initialStep="signin" />;
}
