export type Step =
  | "signin"
  | "password" // existing account
  | "create" // new account
  | "otp"
  | "forgot"
  | "inbox"
  | "profile";

export const STEPS: Step[] = ["signin", "password", "create", "otp", "forgot", "inbox", "profile"];
