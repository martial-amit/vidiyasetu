"use server";

import { revalidatePath } from "next/cache";
import {
  cancelReservation as cancelReservationMock,
  reserveBook as reserveBookMock,
  ReservationError,
} from "@/lib/library-store";
import { getStudent } from "@/lib/mock-store";

export async function reserveBookAction(input: { bookId: string; studentId: string }) {
  const stu = getStudent(input.studentId);
  if (!stu) return { ok: false as const, reason: "Student not found" };
  try {
    const rsv = reserveBookMock({
      bookId: input.bookId,
      studentId: stu.id,
      studentName: stu.fullName,
      studentClassName: stu.className ?? "—",
    });
    revalidatePath("/dashboard/admin/library");
    revalidatePath("/dashboard/parent/library");
    return { ok: true as const, reservation: rsv };
  } catch (err) {
    if (err instanceof ReservationError) return { ok: false as const, reason: err.message };
    return { ok: false as const, reason: "Reserve fail" };
  }
}

export async function cancelReservationAction(reservationId: string) {
  const ok = cancelReservationMock(reservationId);
  revalidatePath("/dashboard/admin/library");
  revalidatePath("/dashboard/parent/library");
  return { ok };
}
