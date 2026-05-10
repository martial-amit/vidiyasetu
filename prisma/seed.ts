/* eslint-disable no-console */
/**
 * Vidiya Setu seed — populates a fresh tenant ("DAV Public School, Ludhiana") with
 * realistic Indian-school demo data so the dashboard is meaningful out of the box.
 *
 * Idempotent: deletes existing rows for the school slug before reseeding.
 *
 * Run: `pnpm db:seed` (after a working DATABASE_URL).
 */
import {
  AttendanceStatus,
  Board,
  FeeFrequency,
  Gender,
  HomeworkStatus,
  NoticeAudience,
  NoticePriority,
  ParentRelation,
  PaymentMethod,
  PaymentStatus,
  PrismaClient,
  SchoolType,
  SubscriptionStatus,
  SubscriptionTier,
  UserRole,
} from "@prisma/client";

const prisma = new PrismaClient();

const SCHOOL_SLUG = "dav-public-school-ludhiana";
const dicebear = (seed: string) =>
  `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;

// ---------- Source data ----------------------------------------------------

const FIRST_NAMES_M = ["Aarav", "Vihaan", "Rohan", "Kabir", "Ishaan", "Arjun", "Reyansh", "Yuvraj", "Krishna", "Aditya", "Harsh", "Shaurya"];
const FIRST_NAMES_F = ["Aanya", "Diya", "Saanvi", "Myra", "Anika", "Ishita", "Riya", "Pari", "Aadhya", "Navya", "Meera", "Tanvi"];
const SURNAMES = ["Sharma", "Verma", "Singh", "Gupta", "Aggarwal", "Kapoor", "Bansal", "Bedi", "Chawla", "Khanna", "Mehra", "Sandhu", "Sahni", "Sethi"];

const SUBJECTS = [
  { code: "ENG", name: "English" },
  { code: "HIN", name: "Hindi" },
  { code: "MATH", name: "Mathematics" },
  { code: "SCI", name: "Science" },
  { code: "SST", name: "Social Studies" },
  { code: "PHY", name: "Physics" },
  { code: "CHEM", name: "Chemistry" },
  { code: "BIO", name: "Biology" },
  { code: "CS", name: "Computer Science" },
  { code: "PE", name: "Physical Education" },
];

const TEACHERS = [
  { firstName: "Sunita", lastName: "Sharma", phone: "9876500001", designation: "Senior Teacher", subjects: ["MATH", "PHY"] },
  { firstName: "Ramesh", lastName: "Verma", phone: "9876500002", designation: "Teacher", subjects: ["ENG", "HIN"] },
  { firstName: "Anjali", lastName: "Kapoor", phone: "9876500003", designation: "HOD Science", subjects: ["SCI", "BIO", "CHEM"] },
  { firstName: "Vikram", lastName: "Singh", phone: "9876500004", designation: "Teacher", subjects: ["CS", "SST", "PE"] },
];

const CLASSES_DEF = [
  { name: "Class 8 - A", grade: 8, section: "A" },
  { name: "Class 9 - A", grade: 9, section: "A" },
  { name: "Class 10 - A", grade: 10, section: "A" },
  { name: "Class 10 - B", grade: 10, section: "B" },
  { name: "Class 11 - A", grade: 11, section: "A" },
];

const NOTICES = [
  {
    title: "Republic Day celebration — 26 Jan",
    body: "Sabhi students aur parents ko 26 January ko sahi 8:00 baje school me aane ki request hai. Cultural program 8:30 se shuru hoga.",
    audience: NoticeAudience.ALL,
    priority: NoticePriority.HIGH,
  },
  {
    title: "PTM scheduled this Saturday",
    body: "Class 10 ke parents ke saath PTM 18 Jan, Saturday ko 10am-1pm. Class teacher ke saath result discuss kiya jayega.",
    audience: NoticeAudience.PARENTS,
    priority: NoticePriority.NORMAL,
  },
  {
    title: "Half-yearly fees due reminder",
    body: "Jin parents ki half-yearly fees pending hai, please 20 Jan tak deposit karein. UPI/Razorpay link WhatsApp pe send kiya gaya hai.",
    audience: NoticeAudience.PARENTS,
    priority: NoticePriority.URGENT,
  },
];

// ---------- Helpers --------------------------------------------------------

const rng = (() => {
  let s = 1738;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
})();
const pick = <T,>(arr: readonly T[]) => arr[Math.floor(rng() * arr.length)]!;
const inrToPaise = (rupees: number) => rupees * 100;

// ---------- Seed -----------------------------------------------------------

async function main() {
  console.log("🌱 Seeding Vidiya Setu…");

  // Wipe prior tenant (idempotent reseed)
  const prior = await prisma.school.findUnique({ where: { slug: SCHOOL_SLUG } });
  if (prior) {
    console.log(`  → existing school ${prior.id} found, wiping`);
    await prisma.school.delete({ where: { id: prior.id } }); // cascades
  }

  // ---- School + admin ---------------------------------------------------
  const school = await prisma.school.create({
    data: {
      name: "DAV Public School, Ludhiana",
      slug: SCHOOL_SLUG,
      type: SchoolType.SCHOOL,
      board: Board.CBSE,
      city: "Ludhiana",
      state: "Punjab",
      address: "Pakhowal Road, Ludhiana, Punjab 141008",
      phone: "01612452121",
      email: "info@davludhiana.example",
      logoUrl: dicebear("dav-ludhiana"),
      primaryColor: "#2563EB",
      timezone: "Asia/Kolkata",
    },
  });

  await prisma.subscription.create({
    data: {
      schoolId: school.id,
      tier: SubscriptionTier.PRO,
      status: SubscriptionStatus.TRIAL,
      trialEndsAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 60),
      pricePerStudent: 2500, // ₹25 in paise
      studentCount: 0,
    },
  });

  const admin = await prisma.user.create({
    data: {
      schoolId: school.id,
      firstName: "Harpreet",
      lastName: "Singh",
      email: "principal@davludhiana.example",
      phone: "9876543200",
      role: UserRole.SCHOOL_ADMIN,
      avatarUrl: dicebear("admin-harpreet"),
    },
  });

  // ---- Academic years --------------------------------------------------
  const ay25 = await prisma.academicYear.create({
    data: {
      schoolId: school.id,
      name: "2025-26",
      startDate: new Date("2025-04-01"),
      endDate: new Date("2026-03-31"),
      isActive: true,
    },
  });
  await prisma.academicYear.create({
    data: {
      schoolId: school.id,
      name: "2024-25",
      startDate: new Date("2024-04-01"),
      endDate: new Date("2025-03-31"),
      isActive: false,
    },
  });

  // ---- Subjects --------------------------------------------------------
  const subjects = await Promise.all(
    SUBJECTS.map((s) =>
      prisma.subject.create({ data: { schoolId: school.id, code: s.code, name: s.name } })
    )
  );
  const subjectByCode = new Map(subjects.map((s) => [s.code, s]));

  // ---- Teachers -------------------------------------------------------
  type TeacherSeed = {
    teacher: Awaited<ReturnType<typeof prisma.teacher.create>>;
    user: Awaited<ReturnType<typeof prisma.user.create>>;
    def: (typeof TEACHERS)[number];
  };
  const teachers: TeacherSeed[] = [];
  for (let i = 0; i < TEACHERS.length; i++) {
    const t = TEACHERS[i]!;
    const user = await prisma.user.create({
      data: {
        schoolId: school.id,
        firstName: t.firstName,
        lastName: t.lastName,
        phone: t.phone,
        email: `${t.firstName.toLowerCase()}.${t.lastName.toLowerCase()}@davludhiana.example`,
        role: UserRole.TEACHER,
        avatarUrl: dicebear(`teacher-${t.firstName}`),
      },
    });
    const teacher = await prisma.teacher.create({
      data: {
        schoolId: school.id,
        userId: user.id,
        employeeId: `EMP${String(101 + i).padStart(3, "0")}`,
        designation: t.designation,
        qualification: i === 2 ? "M.Sc. Biology, B.Ed" : "M.A., B.Ed",
        joinedAt: new Date(`${2018 + i}-06-15`),
      },
    });
    teachers.push({ teacher, user, def: t });
  }

  // ---- Classes ---------------------------------------------------------
  const classes = await Promise.all(
    CLASSES_DEF.map((c, i) =>
      prisma.class.create({
        data: {
          schoolId: school.id,
          academicYearId: ay25.id,
          name: c.name,
          grade: c.grade,
          section: c.section,
          classTeacherId: teachers[i % teachers.length]!.teacher.id,
        },
      })
    )
  );

  // ---- ClassSubjects (which subjects taught in each class) -----------
  for (const cls of classes) {
    const coreCodes =
      cls.grade <= 9
        ? ["ENG", "HIN", "MATH", "SCI", "SST", "CS", "PE"]
        : ["ENG", "MATH", "PHY", "CHEM", "BIO", "CS", "PE"];
    for (const code of coreCodes) {
      const subj = subjectByCode.get(code)!;
      const teach = teachers.find((tt) => tt.def.subjects.includes(code));
      await prisma.classSubject.create({
        data: {
          classId: cls.id,
          subjectId: subj.id,
          teacherId: teach?.teacher.id ?? null,
        },
      });
    }
  }

  // ---- Students + parents ---------------------------------------------
  const students: { id: string; classId: string; fullName: string }[] = [];
  let admCounter = 1001;
  for (let s = 0; s < 30; s++) {
    const cls = classes[s % classes.length]!;
    const isMale = s % 2 === 0;
    const first = pick(isMale ? FIRST_NAMES_M : FIRST_NAMES_F);
    const last = pick(SURNAMES);
    const fullName = `${first} ${last}`;
    const admissionNo = `DAV${admCounter++}`;
    const studentRow = await prisma.student.create({
      data: {
        schoolId: school.id,
        classId: cls.id,
        admissionNo,
        rollNo: String(Math.floor(s / 5) + 1).padStart(2, "0"),
        firstName: first,
        lastName: last,
        fullName,
        gender: isMale ? Gender.MALE : Gender.FEMALE,
        dob: new Date(2010 + (cls.grade - 8), (s * 17) % 12, ((s * 7) % 28) + 1),
        bloodGroup: pick(["O+", "A+", "B+", "AB+", "O-"] as const),
        avatarUrl: dicebear(`student-${admissionNo}`),
        address: `H. No. ${100 + s}, ${pick(["Model Town", "Sarabha Nagar", "Civil Lines", "BRS Nagar", "Punjabi Bagh"] as const)}, Ludhiana`,
      },
    });
    students.push({ id: studentRow.id, classId: cls.id, fullName });

    // Father (primary parent)
    const father = await prisma.user.create({
      data: {
        schoolId: school.id,
        firstName: pick(FIRST_NAMES_M),
        lastName: last,
        phone: `98765${String(20000 + s).slice(-5)}`,
        role: UserRole.PARENT,
        avatarUrl: dicebear(`father-${admissionNo}`),
      },
    });
    await prisma.studentParent.create({
      data: { studentId: studentRow.id, userId: father.id, relation: ParentRelation.FATHER, isPrimary: true },
    });

    // Mother (every other student, to vary)
    if (s % 2 === 0) {
      const mother = await prisma.user.create({
        data: {
          schoolId: school.id,
          firstName: pick(FIRST_NAMES_F),
          lastName: last,
          phone: `98765${String(30000 + s).slice(-5)}`,
          role: UserRole.PARENT,
          avatarUrl: dicebear(`mother-${admissionNo}`),
        },
      });
      await prisma.studentParent.create({
        data: { studentId: studentRow.id, userId: mother.id, relation: ParentRelation.MOTHER },
      });
    }
  }

  await prisma.subscription.update({
    where: { schoolId: school.id },
    data: { studentCount: students.length },
  });

  // ---- Attendance for last 30 days -----------------------------------
  console.log("  → marking 30 days of attendance");
  for (let d = 0; d < 30; d++) {
    const date = new Date();
    date.setDate(date.getDate() - d);
    date.setHours(8, 0, 0, 0);
    const isSunday = date.getDay() === 0;
    if (isSunday) continue;

    for (const s of students) {
      // ~93% present, 4% absent, 2% late, 1% half-day — realistic for an Indian school
      const r = rng();
      let status: AttendanceStatus;
      if (r < 0.93) status = AttendanceStatus.PRESENT;
      else if (r < 0.97) status = AttendanceStatus.ABSENT;
      else if (r < 0.99) status = AttendanceStatus.LATE;
      else status = AttendanceStatus.HALF_DAY;

      await prisma.attendance.create({
        data: {
          schoolId: school.id,
          classId: s.classId,
          studentId: s.id,
          date,
          status,
        },
      });
    }
  }

  // ---- Fee structure ---------------------------------------------------
  const tuition = await prisma.feeStructure.create({
    data: {
      schoolId: school.id,
      academicYearId: ay25.id,
      name: "Tuition Fee",
      amount: inrToPaise(4500),
      frequency: FeeFrequency.MONTHLY,
    },
  });
  await prisma.feeStructure.create({
    data: {
      schoolId: school.id,
      academicYearId: ay25.id,
      name: "Transport",
      amount: inrToPaise(1200),
      frequency: FeeFrequency.MONTHLY,
    },
  });
  await prisma.feeStructure.create({
    data: {
      schoolId: school.id,
      academicYearId: ay25.id,
      name: "Annual Charges",
      amount: inrToPaise(15000),
      frequency: FeeFrequency.ANNUAL,
    },
  });

  // ---- Some payments (60% paid, 30% pending, 10% partial) ------------
  let receiptCounter = 25001;
  for (const s of students) {
    const r = rng();
    const status =
      r < 0.6 ? PaymentStatus.PAID : r < 0.9 ? PaymentStatus.PENDING : PaymentStatus.PARTIAL;
    const amount = status === PaymentStatus.PARTIAL ? inrToPaise(2500) : inrToPaise(4500);
    const paidAt = status === PaymentStatus.PAID ? new Date(Date.now() - Math.floor(rng() * 25 * 86400000)) : null;
    const payment = await prisma.feePayment.create({
      data: {
        schoolId: school.id,
        studentId: s.id,
        feeStructureId: tuition.id,
        amount,
        status,
        method: status === PaymentStatus.PAID ? pick([PaymentMethod.UPI, PaymentMethod.RAZORPAY, PaymentMethod.CASH] as const) : null,
        txnId: status === PaymentStatus.PAID ? `pay_${Math.floor(rng() * 1e10).toString(36)}` : null,
        dueDate: new Date(Date.now() + 7 * 86400000),
        paidAt,
      },
    });
    if (status === PaymentStatus.PAID) {
      await prisma.receipt.create({
        data: {
          schoolId: school.id,
          paymentId: payment.id,
          receiptNo: `RC${receiptCounter++}`,
          collectedById: admin.id,
        },
      });
    }
  }

  // ---- Homework + submissions -----------------------------------------
  console.log("  → seeding homework & submissions");
  const hwSamples = [
    { sub: "MATH", title: "Linear Equations — Exercise 3.2", desc: "Q1 to Q12. Show all working steps." },
    { sub: "ENG", title: "Essay: My Hero", desc: "Likhiye 250-300 words me, koi bhi role model par." },
    { sub: "SCI", title: "Acids, Bases & Salts — read chapter", desc: "Tomorrow class me MCQ test hoga." },
    { sub: "CS", title: "HTML Practice", desc: "Build a basic profile page using HTML tags learnt today." },
    { sub: "PHY", title: "Numericals — Motion", desc: "Solve numericals 1-8 from chapter 8 NCERT." },
  ];

  for (const cls of classes) {
    for (const hw of hwSamples) {
      const subj = subjectByCode.get(hw.sub);
      if (!subj) continue;
      const teach = teachers.find((tt) => tt.def.subjects.includes(hw.sub));
      if (!teach) continue;
      const homework = await prisma.homework.create({
        data: {
          schoolId: school.id,
          classId: cls.id,
          subjectId: subj.id,
          teacherId: teach.teacher.id,
          authorId: teach.user.id,
          title: hw.title,
          description: hw.desc,
          dueDate: new Date(Date.now() + Math.floor(rng() * 7) * 86400000),
        },
      });

      for (const s of students.filter((st) => st.classId === cls.id)) {
        const r = rng();
        const status =
          r < 0.55 ? HomeworkStatus.SUBMITTED : r < 0.8 ? HomeworkStatus.ASSIGNED : HomeworkStatus.LATE;
        await prisma.homeworkSubmission.create({
          data: {
            homeworkId: homework.id,
            studentId: s.id,
            status,
            submittedAt: status === HomeworkStatus.SUBMITTED ? new Date() : null,
          },
        });
      }
    }
  }

  // ---- Exams + results ------------------------------------------------
  console.log("  → seeding exams & results");
  for (const cls of classes) {
    const examSubjects = subjects.filter((s) =>
      cls.grade <= 9
        ? ["ENG", "HIN", "MATH", "SCI", "SST"].includes(s.code)
        : ["ENG", "MATH", "PHY", "CHEM", "BIO"].includes(s.code)
    );
    const teach = teachers[0]!.teacher;

    const exam = await prisma.exam.create({
      data: {
        schoolId: school.id,
        academicYearId: ay25.id,
        classId: cls.id,
        createdById: teach.id,
        name: "Mid-term Exam",
        startDate: new Date(Date.now() - 21 * 86400000),
        endDate: new Date(Date.now() - 14 * 86400000),
      },
    });

    for (const subj of examSubjects) {
      await prisma.examSubject.create({
        data: { examId: exam.id, subjectId: subj.id, maxMarks: 100, passMarks: 33 },
      });
    }

    for (const s of students.filter((st) => st.classId === cls.id)) {
      for (const subj of examSubjects) {
        const marks = Math.max(28, Math.min(99, Math.floor(50 + rng() * 50)));
        const grade =
          marks >= 90 ? "A+" : marks >= 80 ? "A" : marks >= 70 ? "B+" : marks >= 60 ? "B" : marks >= 50 ? "C" : marks >= 33 ? "D" : "F";
        await prisma.examResult.create({
          data: { examId: exam.id, studentId: s.id, subjectId: subj.id, marks, grade },
        });
      }
    }
  }

  // ---- Notices --------------------------------------------------------
  for (const n of NOTICES) {
    await prisma.notice.create({
      data: {
        schoolId: school.id,
        authorId: admin.id,
        title: n.title,
        body: n.body,
        audience: n.audience,
        priority: n.priority,
        publishedAt: new Date(Date.now() - Math.floor(rng() * 5) * 86400000),
      },
    });
  }

  console.log("✅ Seed complete:");
  console.log(`   School: ${school.name} (${school.id})`);
  console.log(`   Admin login: ${admin.phone}  /  ${admin.email}`);
  console.log(`   Teachers: ${teachers.length}`);
  console.log(`   Students: ${students.length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
