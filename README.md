# Creators.app — Login & Bookings flows

Frontend implementation of the **Creator Registration & Login** and **Bookings** flows from the assignment Figma file.

| Version | Link | What it is |
|---|---|---|
| **Real** (`main`) | https://creators-app-booking-flow.vercel.app | Real creator landing page, real sign-up / login with Supabase (email, phone, codes) |
| **Dummy** (`preview`) | https://creators-app-booking-flo-git-7682a3-nikhilkumarjain09s-projects.vercel.app/ | Lo-fi landing page exactly as in Figma, mocked login (no real accounts) |

Dummy login rules: existing accounts `aanya@example.com` / `demo@creators.app` with password `password123`; any other email creates a new account; every code is `123456`.

Built with **Next.js 16 (App Router)**, **React 19**, **TypeScript**, **Tailwind CSS v4**, Geist font and `lucide-react` icons. Authentication uses **Supabase**.

### Trying the live app

1. Open the live app and click **Join as creator**. Sign up with any email address you can open: a 6-digit code is emailed to you.
2. Complete your profile (photo upload and crop), pick a look for your website, then open **Bookings**.
3. Click **Set up bookings**, change any hour and **Save availability** to unlock the bookings dashboard.

**Signing in with a phone number:** choose **Use Mobile Number** and enter your number; a 6-digit code is sent by SMS (Vonage). If the SMS doesn't arrive (SMS trial accounts can only reach some numbers), use the test number instead. No SMS is sent for it and the code always works:

| Test phone number | Code |
|---|---|
| `+91 98765 43210` | `123456` |

Bookings data (requests, upcoming calls, earnings) is sample data on the client. Accounts, profiles and photos are real and stored in Supabase.

### Screenshots

Every Figma screen, captured from the product for side-by-side comparison, is in [`screenshots/`](screenshots/README.md).

### Branches

| Branch | What it is |
|---|---|
| `main` | Real creator landing page and real Supabase auth: [real link](https://creators-app-booking-flow.vercel.app) |
| `preview` | The same screens with the lo-fi landing page exactly as in Figma, and mocked auth: [dummy link](https://creators-app-booking-flo-git-7682a3-nikhilkumarjain09s-projects.vercel.app/) |

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start   # production build
```

The layouts are designed for desktop at the Figma frame width (1440px). They work at 1280px and wider.

## Real authentication (Supabase)

The `main` branch has real sign-up and login through [Supabase](https://supabase.com). Without the env vars below, the app falls back to **demo mode**, using the mocked rules in the next section.

| Feature | How it works |
|---|---|
| Email + password | `signUp` / `signInWithPassword`. The sign-in screen checks whether the email already has an account (`email_exists` RPC) to choose between the password step and create-account step |
| Email verification | 6-digit code from the signup email, verified with `verifyOtp` (type `signup`), with resend |
| Forgot password | `resetPasswordForEmail` → email link → `/auth/reset` to set a new password |
| Google | `signInWithOAuth` → `/auth/callback`; the profile step is prefilled from the Google name and photo |
| Phone | `signInWithOtp` / `verifyOtp` (type `sms`). Needs an SMS provider; Supabase test numbers work for free |
| Profile | `profiles` table (unique username), photo uploaded to the `avatars` storage bucket |
| Sessions | Dashboard and website pages need a session; the sidebar user menu has **Log out** |

### Setup

1. Create a Supabase project. Copy `.env.example` to `.env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Add the same two variables in Vercel → Project → Settings → Environment Variables, then redeploy.
2. In Supabase → SQL Editor, run [`supabase/schema.sql`](supabase/schema.sql).
3. In Authentication → URL Configuration:
   - Set **Site URL** to your deployed URL.
   - Add `http://localhost:3000/**` and `https://<your-app>.vercel.app/**` to the redirect URLs.
4. In Authentication → Email Templates → **Confirm signup**, include `{{ .Token }}` so the email shows the 6-digit code.
5. **Google:**
   - In Google Cloud Console, create an OAuth client (Web) with the redirect URI `https://<project-ref>.supabase.co/auth/v1/callback`.
   - Paste its Client ID and Secret into Supabase → Authentication → Providers → Google.
6. **Phone (optional):**
   - Turn on Authentication → Providers → Phone and connect an SMS provider (a Twilio trial works).
   - For free demos, add a test number such as `+919999999999` → `123456`.

## Walkthrough

| Route | What it shows |
|---|---|
| `/` | Landing page → **Sign in / Join as creator** |
| `/login` | Sign in or sign up modal (email or mobile number, Google/Apple) |
| `/onboarding/website` | "Here's your website": preview with colour and font customisation |
| `/bookings` | First-time intro (C0) until availability is saved, then the bookings dashboard |
| `/bookings/availability` | Availability & pricing editor |
| `/home` | Home placeholder (seen behind the call notifications in the design) |

### Demo rules for the login flow (demo mode only)

| Input | Result |
|---|---|
| `aanya@example.com` or `demo@creators.app` | **Existing account** → password screen |
| any other valid email | **New account** → create password → email OTP |
| password `password123` | correct password (anything else → *Incorrect password* error) |
| password under 8 chars, or with no number/symbol | *Weak password* error |
| OTP `123456` | correct code (anything else → *Incorrect code* error) |
| invalid email format | *Invalid email* error |
| username `maya`, `admin`, `creators`, `aisha` or `support` | *Username taken* error |
| photo over 5 MB, or not an image | *Image too large / invalid file* error |
| an image file that can't be decoded | *Upload failed* modal |

Tip: open any auth step directly with `/login/` followed by `signin`, `password`, `create`, `otp`, `forgot`, `inbox` or `profile`.

To start again from a clean state, clear the site's localStorage.

### Screens implemented

**Registration & Login:** landing page, 3a sign in/up (email and phone), 3b existing account password, 3c create password, 3e OTP verification (paste, auto-advance, resend timer), forgot password and check-your-inbox, 3f profile completion with photo upload, crop (drag and zoom), upload-failed, 3g website preview and customisation, plus every error state in the "Failure states" row.

**Bookings:**
- C0 first-time intro
- C5 availability: weekly hours, C25 inline add/edit hours, C26/C26b copy hours popover, C27 unavailable days calendar with booked-call clash warning, booking rules, barter info, Pricing tab
- C40/C40b saving, then the "saved" toast
- C41/C42 unsaved-changes modals (leaving the page or switching tabs)
- C48/C50/C1 bookings dashboard
- C23 fan request side panel
- C36 decline modal, then C32 refund toast
- C49 per-call "more" menu and "Cancel all upcoming calls"
- C51/C51b call notifications that appear on any dashboard page

The next call (Kabir Singh) runs on a simulated clock. About 12 s after you open the dashboard, the join window opens and the **"Starts in 10 min"** notification appears. About 25 s after that, the call goes **live** and the **"Kabir is waiting"** notification appears. You can also click **"Opens at 3:50 PM"** on the next-call card to skip ahead.

## Project structure

```
src/
  app/
    page.tsx                     landing
    login/page.tsx               auth flow
    onboarding/website/page.tsx  website preview
    (dashboard)/                 sidebar layout, toasts, call notifications
      bookings/page.tsx
      bookings/availability/page.tsx
      home/page.tsx
      [section]/page.tsx         placeholder for sidebar items outside the assignment
  components/
    auth/          AuthFlow, ProfileStep (+ crop), form fields
    onboarding/    WebsitePreview
    bookings/      intro, dashboard, side panel, modals
    availability/  weekly hours, copy popover, unavailable-days calendar
    dashboard/     sidebar, shared context, notifications
    ui.tsx         buttons, modal, toast, checkbox, avatar
  lib/             localStorage store, mock bookings data
```
