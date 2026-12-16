"use client";

import { useAppState } from "@/lib/store";
import { BookingsIntro } from "@/components/bookings/BookingsIntro";
import { BookingsDashboard } from "@/components/bookings/BookingsDashboard";

export default function BookingsPage() {
  const setUp = useAppState((s) => s.bookingsSetUp);
  return setUp ? <BookingsDashboard /> : <BookingsIntro />;
}
