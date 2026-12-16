/** Sample public creator profiles (demo data, server- and client-safe). */

export type PublicCreator = {
  username: string;
  name: string;
  initials: string;
  tagline: string;
  followers: string;
  bio: string;
  location: string;
  verified: boolean;
  stats: { label: string; value: string }[];
  reviews: { name: string; text: string; meta: string }[];
};

export const CREATORS: Record<string, PublicCreator> = {
  maya: {
    username: "maya",
    name: "Maya Chen",
    initials: "MC",
    tagline: "Yoga teacher",
    followers: "128K",
    bio: "Certified Hatha & Vinyasa teacher helping busy people build a 20-minute daily practice. Book a call for a personalised routine, posture check, or just to talk through where you're stuck.",
    location: "Bengaluru, India",
    verified: true,
    stats: [
      { label: "Followers", value: "128K" },
      { label: "Calls done", value: "640+" },
      { label: "Rating", value: "4.9" },
    ],
    reviews: [
      { name: "Riya M.", meta: "1:1 video call", text: "Maya fixed my lower-back pain routine in one call. Super warm and practical." },
      { name: "Arjun K.", meta: "Inner Circle member", text: "The weekly live class is the only thing that keeps me consistent. Worth every rupee." },
      { name: "Sneha P.", meta: "Voice call", text: "Quick, focused and kind. Came away with a clear 4-week plan." },
    ],
  },
};

/** Unknown usernames render the same template with a neutral sample profile. */
export function getCreator(username: string): PublicCreator {
  const known = CREATORS[username.toLowerCase()];
  if (known) return known;
  const clean = username.replace(/[^a-z0-9._-]/gi, "").slice(0, 30) || "creator";
  const name = clean
    .split(/[._-]+/)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");
  return {
    username: clean,
    name,
    initials: name
      .split(" ")
      .map((p) => p[0])
      .slice(0, 2)
      .join("")
      .toUpperCase(),
    tagline: "Creator",
    followers: "1.2K",
    bio: `Hi, I'm ${name.split(" ")[0]}. Book a 1:1 call to ask me anything, or join my Inner Circle for members-only posts and monthly live sessions.`,
    location: "India",
    verified: false,
    stats: [
      { label: "Followers", value: "1.2K" },
      { label: "Calls done", value: "12" },
      { label: "Rating", value: "5.0" },
    ],
    reviews: [],
  };
}

export type Offering = { id: "video" | "voice"; label: string; minutes: number; price: number };

export const CALL_OFFERINGS: Offering[] = [
  { id: "video", label: "1:1 video call", minutes: 30, price: 1500 },
  { id: "voice", label: "Voice call", minutes: 15, price: 800 },
];

export const MEMBERSHIP = {
  name: "Inner Circle",
  price: 599,
  perks: ["Weekly live class (Sundays, 8 AM)", "Members-only posts & routines", "Priority booking for 1:1 calls", "Cancel anytime"],
};

/** Next 7 days as fixed sample dates (no Date() at render). */
export const BOOKING_DAYS: { id: string; weekday: string; day: number; month: string; slots: { time: string; taken?: boolean }[] }[] = [
  { id: "d1", weekday: "Thu", day: 17, month: "Dec", slots: [{ time: "10:00 AM" }, { time: "11:30 AM", taken: true }, { time: "4:00 PM" }, { time: "6:30 PM" }] },
  { id: "d2", weekday: "Fri", day: 18, month: "Dec", slots: [{ time: "9:00 AM" }, { time: "12:00 PM" }, { time: "5:00 PM", taken: true }] },
  { id: "d3", weekday: "Sat", day: 19, month: "Dec", slots: [{ time: "8:00 AM" }, { time: "9:30 AM" }, { time: "11:00 AM" }] },
  { id: "d4", weekday: "Sun", day: 20, month: "Dec", slots: [] },
  { id: "d5", weekday: "Mon", day: 21, month: "Dec", slots: [{ time: "10:00 AM" }, { time: "2:00 PM" }, { time: "4:00 PM" }, { time: "7:00 PM" }] },
  { id: "d6", weekday: "Tue", day: 22, month: "Dec", slots: [{ time: "11:00 AM", taken: true }, { time: "3:30 PM" }, { time: "6:00 PM" }] },
  { id: "d7", weekday: "Wed", day: 23, month: "Dec", slots: [{ time: "9:00 AM" }, { time: "1:00 PM" }, { time: "5:30 PM" }] },
];

export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");
