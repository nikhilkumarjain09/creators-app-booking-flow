import { WebsitePreview } from "@/components/onboarding/WebsitePreview";
import { AuthGate } from "@/components/auth/AuthGate";

export const metadata = { title: "Your website · Creators.app" };

export default function Page() {
  return (
    <AuthGate>
      <WebsitePreview />
    </AuthGate>
  );
}
