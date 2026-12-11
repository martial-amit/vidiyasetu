import "server-only";
import { createHash } from "node:crypto";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { db } from "@/lib/db";

const text = (min: number, max: number) => z.string().trim().min(min).max(max);
const ref = text(1, 90);
const setupInput = z.object({ schoolName: text(2, 120), city: text(2, 80), adminName: text(2, 100) });
const studentInput = z.object({
  admissionNo: text(1, 40).transform((value) => value.toUpperCase()),
  firstName: text(1, 60),
  lastName: z.string().trim().max(60),
  classId: z.union([z.literal(""), ref]),
});
const statusInput = z.object({ id: ref, active: z.enum(["yes", "no"]) });
const paymentInput = z.object({
  studentId: ref,
  method: z.enum(["CASH", "UPI", "CARD", "NETBANKING", "CHEQUE", "OTHER"]),
  amount: z.string().trim().regex(/^\d{1,7}(?:\.\d{1,2})?$/).transform((value) => {
    const [rupees, fraction = ""] = value.split(".");
    return Number(rupees) * 100 + Number(fraction.padEnd(2, "0"));
  }).pipe(z.number().int().positive().max(100_000_000)),
  reference: z.uuid(),
});
const classInput = z.object({
  grade: z.string().regex(/^(?:[1-9]|1[0-2])$/).transform(Number),
  section: z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{1,8}$/),
});

export function uniqueConflict(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

export async function setupSchool(identity: { id: string; email: string }, form: URLSearchParams) {
  const input = setupInput.safeParse(Object.fromEntries(form));
  if (!input.success) return "invalid";
  const { schoolName, city, adminName } = input.data;
  const suffix = createHash("sha256").update(identity.id).digest("hex").slice(0, 16);
  const slug = schoolName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 55);
  const now = new Date(Date.now() + 330 * 60_000);
  const year = now.getUTCFullYear() - (now.getUTCMonth() < 3 ? 1 : 0);

  try {
    await db.school.create({
      data: {
        name: schoolName,
        slug: (slug || "school") + "-" + suffix,
        city,
        users: { create: { id: identity.id, email: identity.email, firstName: adminName, role: "SCHOOL_ADMIN" } },
        academicYears: {
          create: {
            name: String(year) + "–" + String(year + 1).slice(-2),
            startDate: new Date(Date.UTC(year, 3, 1)),
            endDate: new Date(Date.UTC(year + 1, 2, 31)),
            isActive: true,
          },
        },
      },
    });
    return "school-created";
  } catch (error) {
    if (!uniqueConflict(error)) throw error;
    const existing = await db.user.findUnique({ where: { id: identity.id }, select: { schoolId: true, active: true, role: true } });
    if (existing?.active && existing.role === "SCHOOL_ADMIN" && existing.schoolId) return "school-created";
    return "conflict";
  }
}

export async function addClass(schoolId: string, form: URLSearchParams) {
  const input = classInput.safeParse(Object.fromEntries(form));
  if (!input.success) return "invalid";
  const active = await db.academicYear.findFirst({
    where: { schoolId, isActive: true }, orderBy: { startDate: "desc" }, select: { id: true },
  });
  if (!active) return "no-year";
  const { grade, section } = input.data;
  await db.class.create({ data: { schoolId, academicYearId: active.id, name: "Class " + grade + "-" + section, grade, section } });
  return "class-added";
}

export async function addStudent(schoolId: string, form: URLSearchParams) {
  const input = studentInput.safeParse(Object.fromEntries(form));
  if (!input.success) return "invalid";
  const { admissionNo, firstName, lastName, classId } = input.data;
  try {
    await db.student.create({
      data: {
        school: { connect: { id: schoolId } },
        ...(classId ? { class: { connect: { id: classId, schoolId, academicYear: { isActive: true } } } } : {}),
        admissionNo, firstName, lastName: lastName || null,
        fullName: [firstName, lastName].filter(Boolean).join(" "),
      },
    });
    return "student-added";
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") return "invalid";
    throw error;
  }
}

export async function studentStatus(schoolId: string, form: URLSearchParams) {
  const input = statusInput.safeParse(Object.fromEntries(form));
  if (!input.success) return "invalid";
  const { id, active } = input.data;
  const updated = await db.student.updateMany({ where: { id, schoolId }, data: { active: active === "yes" } });
  return updated.count ? "student-updated" : "invalid";
}

type SchoolActor = { schoolId: string; userId: string };

export async function recordPayment(actor: SchoolActor, form: URLSearchParams) {
  const input = paymentInput.safeParse(Object.fromEntries(form));
  if (!input.success) return "invalid";
  const { studentId, method, amount, reference } = input.data;
  const { schoolId, userId } = actor;
  const txnId = "workspace:" + reference;
  const existingPayment = () => db.feePayment.findFirst({
    where: { schoolId, txnId },
    select: { studentId: true, method: true, amount: true, receipt: { select: { collectedById: true } } },
  });
  const isSamePayment = (entry: Awaited<ReturnType<typeof existingPayment>>) =>
    entry?.studentId === studentId && entry.method === method &&
    entry.amount === amount && entry.receipt?.collectedById === userId;

  const previous = await existingPayment();
  if (previous) return isSamePayment(previous) ? "fee-recorded" : "conflict";
  const student = await db.student.findFirst({ where: { id: studentId, schoolId, active: true }, select: { id: true } });
  if (!student) return "invalid";

  try {
    await db.feePayment.create({
      data: {
        school: { connect: { id: schoolId } },
        student: { connect: { id: studentId, schoolId, active: true } },
        status: "PAID", amount, method, txnId, paidAt: new Date(),
        receipt: {
          create: {
            school: { connect: { id: schoolId } },
            collectedBy: { connect: { id: userId, schoolId, active: true } },
            receiptNo: "VS-" + reference.replaceAll("-", "").toUpperCase(),
          },
        },
      },
    });
    return "fee-recorded";
  } catch (error) {
    if (uniqueConflict(error)) return isSamePayment(await existingPayment()) ? "fee-recorded" : "conflict";
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") return "invalid";
    throw error;
  }
}
