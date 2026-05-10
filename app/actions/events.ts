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

export async function createEvent(input: EventInput) {
  const e = createEventMock(input);
  revalidatePath("/dashboard/admin/events");
  revalidatePath("/dashboard/parent/events");
  return e;
}

export async function updateEvent(input: { id: string; patch: Partial<EventInput> }) {
  const e = updateEventMock(input.id, input.patch);
  revalidatePath("/dashboard/admin/events");
  revalidatePath("/dashboard/parent/events");
  return e;
}

export async function deleteEvent(eventId: string) {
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
  const e = addPhotosMock(input.eventId, input.urls);
  revalidatePath("/dashboard/admin/events");
  revalidatePath("/dashboard/parent/events");
  return e;
}
