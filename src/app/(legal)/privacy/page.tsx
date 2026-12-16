import { LegalDoc } from "@/components/public/LegalDoc";

export const metadata = { title: "Privacy Policy · Creators.app" };

export default function PrivacyPage() {
  return (
    <LegalDoc
      title="Privacy Policy"
      updated="1 December 2026"
      intro="We collect only what we need to run your page, process payments and keep the platform safe. We never sell your personal data."
      sections={[
        {
          heading: "What we collect",
          body: [
            "Account details you give us: name, email, username, profile photo and payout details.",
            "Activity on the platform: bookings, memberships, messages with fans and brands, and basic device and usage information.",
          ],
        },
        {
          heading: "How we use it",
          body: [
            "To run your creator page, schedule and connect calls, process payments and payouts, and send you important account emails.",
            "To prevent fraud and abuse, and to improve the product using aggregated, de-identified usage data.",
          ],
        },
        {
          heading: "Who we share it with",
          body: [
            "Fans and brands see what's on your public page. When someone books you, they see your name and the call details; you see their name and email.",
            "We use trusted processors for payments, video calls and email delivery. They may only use your data to provide those services to us.",
          ],
        },
        {
          heading: "Your choices",
          body: [
            "You can view, update or export your data from Settings at any time, and delete your account whenever you like.",
            "You can turn off marketing emails with one click. Account and booking emails can't be turned off while your account is active.",
          ],
        },
        {
          heading: "Data retention",
          body: [
            "We keep your data while your account is active. After you delete it, we remove personal data within 30 days, except records we must keep for tax and legal reasons.",
          ],
        },
        {
          heading: "Contact",
          body: ["For privacy questions or requests, email support@creators.app."],
        },
      ]}
    />
  );
}
