# Screenshots

Product screenshots of every screen in the assignment Figma, for side-by-side comparison with the design.
Captured at 1440 × 900 with demo data. File names start with the Figma frame code, and both folders use the same names.

| Folder | Version | Live link |
|---|---|---|
| [`real/`](real) | `main`: real creator landing page and real auth | https://creators-app-booking-flow.vercel.app |
| [`dummy/`](dummy) | `preview`: lo-fi landing page exactly as in Figma, mocked auth | https://creators-app-booking-flo-git-7682a3-nikhilkumarjain09s-projects.vercel.app/ |

Most screens look the same in both. The landing page differs, and so does the logo at the top of the sign-in card: the real logo on `main`, the Figma placeholder on `preview`.

## Landing page

| Figma | Screenshot |
|---|---|
| Landing page | `00-landing.png` · whole page: `00-landing-full-page.png` |

## 01 — Creator registration & login

Each screen has an empty state, a filled state (button active) and its error states.

| Figma | Screenshot |
|---|---|
| 3a Sign in or sign up (email) | `3a-sign-in-email.png` · filled: `3a-sign-in-email-filled.png` · error: `3a-sign-in-email-error.png` |
| 3a Sign in or sign up (mobile number) | `3a-sign-in-phone.png` · filled: `3a-sign-in-phone-filled.png` · error: `3a-sign-in-phone-error.png` |
| 3a Sign in with Apple (coming soon) | `3a-apple-coming-soon.png` |
| 3b Continue with email (existing account) | `3b-existing-account-password.png` · filled: `3b-existing-account-password-filled.png` · error: `3b-existing-account-wrong-password.png` |
| 3c Continue with email (new account) | `3c-create-password.png` · filled: `3c-create-password-strong.png` · error: `3c-create-password-weak-error.png` |
| Forgot password | `3d-forgot-password.png` → `3d-check-inbox.png` |
| 3e OTP verification | `3e-otp-verification.png` · typing: `3e-otp-filling.png` · error: `3e-otp-wrong-code.png` |
| 3f Profile completion | `3f-profile-completion.png` · filled: `3f-profile-with-photo.png` |
| 3f Profile errors | no photo: `3f-profile-no-photo-error.png` · too large: `3f-profile-image-too-large.png` · username taken: `3f-username-taken.png` |
| 3f Crop photo | `3f-crop-photo.png` |
| 3f Crop photo (upload failed) | `3f-upload-failed.png` |
| 3g Here's your website | `3g-website-preview.png` (whole page) |

## 02 — Bookings

| Figma | Screenshot |
|---|---|
| C0 First-time intro | `C0-bookings-first-time-intro.png` |
| C5 Availability: weekly hours | `C5-availability-weekly-hours.png` · pricing tab: `C5-pricing-tab.png` |
| C25 Add hours (inline) | `C25-add-hours-inline.png` |
| C26 Copy hours (popover) | `C26-copy-hours-popover.png` |
| C27 Add unavailable days | `C27-add-unavailable-days.png` |
| C40 / C40b Saving → saved | `C40-saving.png` → `C40b-saved-toast.png` |
| C41 / C42 Unsaved changes | `C41-unsaved-changes-switch-tab.png` · `C42-unsaved-changes-leave.png` |
| C1 / C48 Bookings dashboard | `C1-C48-bookings-dashboard.png` · call menu: `C48-upcoming-call-menu.png` |
| C23 Request details (side panel) | `C23-request-side-panel.png` |
| C36 → C32 Decline request → refunded | `C36-decline-request.png` → `C32-declined-refund-toast.png` |
| C49 Cancel calls | `C49-cancel-one-call.png` · `C49-cancel-all-calls.png` |
| C50 / C51 Join window + upcoming-call notification | `C50-C51-join-window-notification.png` · on Home: `C51-notification-on-home.png` |
| C51b Call has started notification | `C51b-call-live-notification.png` |
