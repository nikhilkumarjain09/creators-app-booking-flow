import { Suspense } from "react";
import { AuthFlow } from "@/components/auth/AuthFlow";
import { STEPS, type Step } from "@/components/auth/steps";

export const metadata = { title: "Sign in · Creators.app" };

type Props = { searchParams: Promise<{ step?: string }> };

/** Optional ?step= lets reviewers open any step directly, e.g. /login?step=profile */
export default function LoginPage({ searchParams }: Props) {
  return (
    // The default sign-in step is prerendered; ?step= resolves at request time.
    <Suspense fallback={<AuthFlow initialStep="signin" />}>
      <LoginWithStep searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginWithStep({ searchParams }: Props) {
  const { step } = await searchParams;
  const initial = STEPS.includes(step as Step) ? (step as Step) : "signin";
  return <AuthFlow key={initial} initialStep={initial} />;
}
