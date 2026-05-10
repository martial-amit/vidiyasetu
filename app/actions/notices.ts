"use server";

import { revalidatePath } from "next/cache";
import {
  createNotice as createNoticeMock,
  deleteNotice as deleteNoticeMock,
  listNotices,
  togglePin as togglePinMock,
  type CreateNoticeInput,
  type NoticeDTO,
} from "@/lib/notices-store";
import { listStudents } from "@/lib/mock-store";
import { enqueue, isAutoTriggerEnabled } from "@/lib/whatsapp";

function tinyDelay(ms = 240) {
  return new Promise<void>((r) => setTimeout(r, ms + Math.random() * 200));
}

export async function createNoticeAction(
  input: CreateNoticeInput & { sendWhatsApp?: boolean }
): Promise<NoticeDTO> {
  await tinyDelay();
  const n = createNoticeMock(input);

  if (input.sendWhatsApp && isAutoTriggerEnabled("notice_general") && !input.scheduledFor) {
    const all = listStudents({ pageSize: 5000 }).rows;
    const targets =
      input.audience === "TEACHERS"
        ? []
        : input.audience === "CLASS"
        ? all.filter((s) => s.classId && (input.classIds ?? []).includes(s.classId))
        : all;
    for (const s of targets) {
      const primary = s.parents.find((p) => p.isPrimary) ?? s.parents[0];
      if (!primary) continue;
      enqueue({
        to: primary.phone,
        template: "notice_general",
        variables: { title: input.title, body: input.body.slice(0, 240) },
        category: "notices",
      });
    }
  }

  revalidatePath("/dashboard/admin/notices");
  revalidatePath("/dashboard/parent/notices");
  return n;
}

export async function deleteNoticeAction(id: string) {
  await tinyDelay(140);
  const ok = deleteNoticeMock(id);
  revalidatePath("/dashboard/admin/notices");
  return { ok };
}

export async function togglePinAction(id: string) {
  await tinyDelay(120);
  const n = togglePinMock(id);
  revalidatePath("/dashboard/admin/notices");
  return n;
}

export async function loadAdminNotices() {
  return listNotices();
}

export async function loadParentNotices() {
  return listNotices({ audience: "PARENTS" });
}
