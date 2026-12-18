import { LegalDoc } from "@/components/public/LegalDoc";

export const metadata = { title: "Terms of Service · Creators.app" };

export default function TermsPage() {
  return (
    <LegalDoc
      title="Terms of Service"
      updated="1 December 2026"
      intro="These terms explain the rules for using Creators.app as a creator, a fan or a brand. By creating a page or booking a call you agree to them. We've tried to keep them short and in plain language."
      sections={[
        {
          heading: "Your account",
          body: [
            "You must be at least 18 to create a creator page. You're responsible for keeping your login secure and for everything that happens under your account.",
            "Your username (creators.app/yourname) is yours while your account is active. We may reclaim usernames that impersonate others or stay inactive for over 12 months.",
          ],
        },
        {
          heading: "Selling on Creators.app",
          body: [
            "You set your own prices for calls, memberships and exclusive content. You're responsible for delivering what you sell, including showing up for calls you accept.",
            "Fans pay upfront when they request a call. Payment is held until you accept; declined or expired requests are refunded in full automatically.",
          ],
        },
        {
          heading: "Fees and payouts",
          body: [
            "The Free plan has no monthly fee and no transaction fees. Pro costs ₹499/month and can be cancelled anytime. Payment processing is included.",
            "Payouts reach your linked bank account within 2 working days of a completed call or membership charge.",
          ],
        },
        {
          heading: "Content and conduct",
          body: [
            "You keep ownership of everything you post. You give us permission to display it on your page and in the app so we can run the service.",
            "Don't use Creators.app for anything illegal, deceptive or harmful, and don't harass fans, brands or other creators. We may remove content or suspend accounts that break these rules.",
          ],
        },
        {
          heading: "Ending your account",
          body: [
            "You can close your account at any time from Settings. Pending payouts are still paid out, and active members are refunded for the unused part of their month.",
          ],
        },
        {
          heading: "Contact",
          body: ["Questions about these terms? Email support@creators.app and a real person will get back to you."],
        },
      ]}
    />
  );
}
