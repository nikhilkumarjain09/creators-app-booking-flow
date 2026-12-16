import { notFound } from "next/navigation";
import { AuthFlow } from "@/components/auth/AuthFlow";
import { STEPS, type Step } from "@/components/auth/steps";

export const metadata = { title: "Sign in · Creators.app" };

/** Open any auth step directly, e.g. /login/profile. Prerendered for every step. */
export function generateStaticParams() {
  return STEPS.filter((s) => s !== "signin").map((step) => ({ step }));
}

export default async function LoginStepPage({ params }: { params: Promise<{ step: string }> }) {
  const { step } = await params;
  if (!STEPS.includes(step as Step)) notFound();
  return <AuthFlow initialStep={step as Step} />;
}
