"use server";

import { revalidatePath } from "next/cache";
import {
  addPhotosToEvent as addPhotosMock,
  createEvent as createEventMock,
  deleteEvent as deleteEventMock,
  setRsvp as setRsvpMock,
  updateEvent as updateEventMock,
  type EventInput,
  type RsvpStatus,
} from "@/lib/events-store";

function tinyDelay(ms = 180) {
  return new Promise<void>((r) => setTimeout(r, ms + Math.random() * 120));
}

export async function createEvent(input: EventInput) {
  await tinyDelay();
  const e = createEventMock(input);
  revalidatePath("/dashboard/admin/events");
  revalidatePath("/dashboard/parent/events");
  return e;
}

export async function updateEvent(input: { id: string; patch: Partial<EventInput> }) {
  await tinyDelay();
  const e = updateEventMock(input.id, input.patch);
  revalidatePath("/dashboard/admin/events");
  revalidatePath("/dashboard/parent/events");
  return e;
}

export async function deleteEvent(eventId: string) {
  await tinyDelay(140);
  const ok = deleteEventMock(eventId);
  revalidatePath("/dashboard/admin/events");
  revalidatePath("/dashboard/parent/events");
  return { ok };
}

export async function setEventRsvp(input: {
  eventId: string;
  studentId: string;
  parentId: string;
  status: RsvpStatus;
  guests?: number;
}) {
  await tinyDelay(120);
  const e = setRsvpMock(input.eventId, {
    studentId: input.studentId,
    parentId: input.parentId,
    status: input.status,
    guests: input.guests,
    respondedAt: new Date().toISOString(),
  });
  revalidatePath("/dashboard/parent/events");
  revalidatePath("/dashboard/admin/events");
  return e;
}

export async function uploadEventPhotos(input: { eventId: string; urls: string[] }) {
  await tinyDelay(200);
  const e = addPhotosMock(input.eventId, input.urls);
  revalidatePath("/dashboard/admin/events");
  revalidatePath("/dashboard/parent/events");
  return e;
}
