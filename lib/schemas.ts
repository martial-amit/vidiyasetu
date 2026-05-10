import { z } from "zod";

export const phoneSchema = z
  .string()
  .regex(/^[6-9]\d{9}$/, { message: "Phone number 10 digits ka hona chahiye (6-9 se start)" });

export const namePart = z
  .string()
  .min(1, { message: "Naam zaroori hai" })
  .max(60, { message: "Bahut lamba hai — 60 characters max" });

export const studentBasicSchema = z.object({
  firstName: namePart,
  lastName: z.string().max(60).optional().or(z.literal("")),
  dob: z
    .string()
    .refine((v) => !v || !Number.isNaN(Date.parse(v)), { message: "Sahi date daaliye" })
    .optional()
    .or(z.literal("")),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]).optional(),
  bloodGroup: z.string().optional().or(z.literal("")),
  avatarUrl: z.string().optional().or(z.literal("")),
});

export const studentAcademicSchema = z.object({
  admissionNo: z
    .string()
    .min(2, { message: "Admission number daaliye" })
    .max(20, { message: "Bahut lamba hai" }),
  classId: z.string().min(1, { message: "Class select karein" }),
  rollNo: z
    .string()
    .max(8, { message: "Roll no bahut lamba hai" })
    .optional()
    .or(z.literal("")),
  joinedAt: z.string().optional().or(z.literal("")),
});

export const parentBlockSchema = z.object({
  name: z.string().min(2, { message: "Parent ka naam chahiye" }),
  phone: phoneSchema,
  relation: z.enum(["FATHER", "MOTHER", "GUARDIAN"]),
});

export const studentParentsSchema = z.object({
  father: parentBlockSchema.optional(),
  mother: parentBlockSchema.optional(),
  primary: z.enum(["father", "mother"]),
  address: z.string().max(200).optional().or(z.literal("")),
  sameAddress: z.boolean(),
}).refine((v) => !!v.father || !!v.mother, {
  message: "Kam se kam ek parent details chahiye",
  path: ["father"],
});

export const fullStudentSchema = studentBasicSchema
  .merge(studentAcademicSchema)
  .merge(z.object({ parents: studentParentsSchema }));

export const classSchema = z.object({
  grade: z.number().min(1).max(12, { message: "Grade 1-12 ke beech hona chahiye" }),
  section: z
    .string()
    .min(1, { message: "Section daaliye (jaise 'A')" })
    .max(2, { message: "1-2 letter ka section" }),
  classTeacherId: z.string().optional().or(z.literal("")),
  subjectIds: z.array(z.string()).min(1, { message: "Kam se kam 1 subject select karein" }),
});

export const teacherSchema = z.object({
  firstName: namePart,
  lastName: z.string().max(60).optional().or(z.literal("")),
  email: z.string().email({ message: "Sahi email daaliye" }).optional().or(z.literal("")),
  phone: phoneSchema,
  employeeId: z.string().max(20).optional().or(z.literal("")),
  designation: z.string().max(60).optional().or(z.literal("")),
  qualification: z.string().max(80).optional().or(z.literal("")),
  joinedAt: z.string().optional().or(z.literal("")),
  subjectIds: z.array(z.string()).min(1, { message: "Kam se kam 1 subject" }),
  classIds: z.array(z.string()),
  avatarUrl: z.string().optional().or(z.literal("")),
});

export type StudentFormValues = z.infer<typeof fullStudentSchema>;
export type ClassFormValues = z.infer<typeof classSchema>;
export type TeacherFormValues = z.infer<typeof teacherSchema>;
