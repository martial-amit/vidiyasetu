/* eslint-disable no-console */
/**
 * Sunrise Public School demo seeder — used in sales pitches.
 *
 * Generates a fully populated tenant against a real Postgres DB:
 *   - 1 admin · 8 teachers · 200 students across 10 classes
 *   - 60 days of attendance history with realistic distributions
 *   - 3 fee structures, payments at mixed statuses
 *   - 3 past exams with full result rows
 *   - 20 homework assignments
 *   - 15 notices
 *
 * Usage:
 *   pnpm seed:demo
 *
 * Idempotent — wipes the school by slug then re-seeds.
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

const SCHOOL_SLUG = "sunrise-public-school-pune";
const dicebear = (s: string) =>
  `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(s)}`;

// Realistic Indian source data ---------------------------------------------

const FIRST_M = ["Aarav", "Vihaan", "Rohan", "Kabir", "Ishaan", "Arjun", "Reyansh", "Yuvraj", "Krishna", "Aditya", "Harsh", "Shaurya", "Atharv", "Advik", "Dhruv", "Vivaan", "Aryan", "Kunal", "Parth", "Rishi", "Sahil"];
const FIRST_F = ["Aanya", "Diya", "Saanvi", "Myra", "Anika", "Ishita", "Riya", "Pari", "Aadhya", "Navya", "Meera", "Tanvi", "Avni", "Sara", "Kiara", "Anaya", "Pihu", "Amaira", "Avantika", "Khushi"];
const SUR = ["Sharma", "Verma", "Singh", "Gupta", "Aggarwal", "Kapoor", "Bansal", "Bedi", "Chawla", "Khanna", "Mehra", "Sandhu", "Sahni", "Sethi", "Patel", "Joshi", "Mehta", "Iyer", "Nair", "Reddy", "Pillai", "Bhatia", "Malhotra", "Kulkarni", "Deshpande"];
const PUNE_AREAS = ["Aundh", "Baner", "Hadapsar", "Kothrud", "Viman Nagar", "Wakad", "Hinjewadi", "Magarpatta", "Camp", "Koregaon Park", "Shivajinagar", "Kalyani Nagar"];

const SUBJECTS = [
  { code: "ENG", name: "English" },
  { code: "HIN", name: "Hindi" },
  { code: "MAR", name: "Marathi" },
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
  { firstName: "Sunita", lastName: "Sharma", phone: "9876600001", designation: "Senior Teacher · HOD Maths", subjects: ["MATH", "PHY"] },
  { firstName: "Ramesh", lastName: "Verma", phone: "9876600002", designation: "Teacher", subjects: ["ENG", "HIN"] },
  { firstName: "Anjali", lastName: "Kapoor", phone: "9876600003", designation: "HOD Science", subjects: ["SCI", "BIO", "CHEM"] },
  { firstName: "Vikram", lastName: "Singh", phone: "9876600004", designation: "Teacher", subjects: ["CS", "SST", "PE"] },
  { firstName: "Pooja", lastName: "Deshpande", phone: "9876600005", designation: "Teacher · Marathi", subjects: ["MAR", "HIN"] },
  { firstName: "Rajesh", lastName: "Kulkarni", phone: "9876600006", designation: "Senior Teacher", subjects: ["MATH", "SCI"] },
  { firstName: "Neha", lastName: "Iyer", phone: "9876600007", designation: "Teacher · Junior wing", subjects: ["ENG", "PE"] },
  { firstName: "Amit", lastName: "Pillai", phone: "9876600008", designation: "HOD Computer Sci", subjects: ["CS"] },
];

const CLASSES_DEF = [
  { name: "Class 5 - A", grade: 5, section: "A" },
  { name: "Class 6 - A", grade: 6, section: "A" },
  { name: "Class 7 - A", grade: 7, section: "A" },
  { name: "Class 8 - A", grade: 8, section: "A" },
  { name: "Class 8 - B", grade: 8, section: "B" },
  { name: "Class 9 - A", grade: 9, section: "A" },
  { name: "Class 9 - B", grade: 9, section: "B" },
  { name: "Class 10 - A", grade: 10, section: "A" },
  { name: "Class 10 - B", grade: 10, section: "B" },
  { name: "Class 11 - A", grade: 11, section: "A" },
];

const NOTICES = [
  { title: "Republic Day celebration · 26 Jan", body: "Sabhi students aur parents 26 Jan ko 8am school me aaiye. Cultural program 8:30 se shuru hoga.", audience: NoticeAudience.ALL, priority: NoticePriority.HIGH },
  { title: "PTM scheduled this Saturday", body: "Class 10 ke parents ke saath PTM 18 Jan, Saturday ko 10am-1pm. Result discuss kiya jayega.", audience: NoticeAudience.PARENTS, priority: NoticePriority.NORMAL },
  { title: "Half-yearly fees due", body: "Pending fees 20 Jan tak deposit karein. UPI/Razorpay link WhatsApp pe send kiya gaya hai.", audience: NoticeAudience.PARENTS, priority: NoticePriority.URGENT },
  { title: "Annual Sports Day · 8 Feb", body: "Sports day 8 Feb ko. Practice schedule class teacher confirm karenge.", audience: NoticeAudience.ALL, priority: NoticePriority.NORMAL },
  { title: "Library books return", body: "Library books 31 Jan tak return karein. Late fees lag jayegi.", audience: NoticeAudience.ALL, priority: NoticePriority.LOW },
  { title: "Free vaccination drive · 12 Feb", body: "Class 1-8 ke students ke liye free vaccination camp. Consent form parents ko bheja gaya hai.", audience: NoticeAudience.PARENTS, priority: NoticePriority.HIGH },
  { title: "Math olympiad registration open", body: "Class 6-10 ke students math olympiad ke liye register kar sakte hain. Last date 28 Jan.", audience: NoticeAudience.ALL, priority: NoticePriority.NORMAL },
  { title: "School trip to Mumbai · Class 9-10", body: "Educational trip 22-24 Feb. Cost ₹2500. Class teacher ko book karwa sakte hain.", audience: NoticeAudience.PARENTS, priority: NoticePriority.NORMAL },
  { title: "Mid-term exam timetable released", body: "Mid-term exam 15-22 Feb. Detailed timetable apne class teacher se collect karein.", audience: NoticeAudience.ALL, priority: NoticePriority.HIGH },
  { title: "Faculty meeting Friday 4pm", body: "Sab teachers ko faculty meeting Friday 4pm staff room me. Attendance compulsory.", audience: NoticeAudience.TEACHERS, priority: NoticePriority.NORMAL },
  { title: "Independence Day rehearsal", body: "Cultural program rehearsal har subah 7am, library ke saamne.", audience: NoticeAudience.ALL, priority: NoticePriority.NORMAL },
  { title: "Annual Day photographs", body: "Last week ki photographs school portal pe upload ho gayi hain. Print orders 5 Feb tak.", audience: NoticeAudience.PARENTS, priority: NoticePriority.LOW },
  { title: "Bus route change · Aundh-Baner", body: "Bus route 7 (Aundh-Baner) ka schedule next Monday se 5 min jaldi shuru hoga.", audience: NoticeAudience.PARENTS, priority: NoticePriority.NORMAL },
  { title: "Saraswati Puja · 25 Jan", body: "Saraswati Puja school auditorium me. Sab welcome hain.", audience: NoticeAudience.ALL, priority: NoticePriority.NORMAL },
  { title: "Holi celebration · dry colors only", body: "Holi school me 14 Mar ko dry colors ke saath. Wet colors strictly prohibited.", audience: NoticeAudience.ALL, priority: NoticePriority.HIGH },
];

const HOMEWORK_TEMPLATES = [
  { sub: "MATH", title: "Linear Equations · Ex 3.2", desc: "Q1-Q12. Show all working steps." },
  { sub: "ENG", title: "Essay · My Hero", desc: "250-300 words about your role model." },
  { sub: "SCI", title: "Acids, Bases & Salts — read", desc: "Tomorrow class me MCQ test hoga." },
  { sub: "CS", title: "HTML profile page", desc: "Build a basic profile page using HTML tags learnt today." },
  { sub: "PHY", title: "Numericals · Motion", desc: "NCERT Ch.8 Q1-Q8." },
  { sub: "HIN", title: "Letter writing · Hindi", desc: "Mitra ko letter likhiye, 150 words." },
  { sub: "MAR", title: "Marathi essay · Mazha Avadta Khel", desc: "200 words, hand-written." },
  { sub: "BIO", title: "Cell diagram", desc: "Animal aur plant cell ke diagrams banayein with labels." },
  { sub: "CHEM", title: "Periodic table · group 1", desc: "Read chapter 5. Class me discussion hogi." },
  { sub: "SST", title: "Civics chapter 4", desc: "Important questions ke answers likhiye." },
  { sub: "ENG", title: "Reading · Treasure Island Ch 1-3", desc: "Summary likhna hai class me." },
  { sub: "MATH", title: "Fractions worksheet", desc: "Worksheet pickup karein staff room se. Submit Friday." },
  { sub: "SCI", title: "Light experiment notes", desc: "Yesterday ke experiment ke observations." },
  { sub: "CS", title: "Python loops practice", desc: "5 programs using for/while loops." },
  { sub: "PE", title: "Yoga poses log", desc: "Roz 10 min yoga karein. Diary me note karein." },
  { sub: "ENG", title: "Grammar · Tenses revision", desc: "Worksheet pages 12-15." },
  { sub: "PHY", title: "Force & motion · MCQs", desc: "20 MCQs from refresher book." },
  { sub: "MATH", title: "Geometry · Angles", desc: "Construct 5 different angles using compass." },
  { sub: "HIN", title: "Kavita · रश्मिरथी", desc: "First canto yaad karke aana hai." },
  { sub: "BIO", title: "Photosynthesis flowchart", desc: "Step-by-step flowchart, neat handwriting." },
];

// ---------- Helpers ------------------------------------------------------

let SEED = 1109;
const rand = () => {
  SEED = (SEED * 9301 + 49297) % 233280;
  return SEED / 233280;
};
const pick = <T,>(arr: readonly T[]) => arr[Math.floor(rand() * arr.length)]!;
const inrToPaise = (rupees: number) => rupees * 100;
const id = (p: string) => `${p}_${Math.random().toString(36).slice(2, 10)}`;
void id;

async function main() {
  console.log("🌅 Seeding Sunrise Public School, Pune…");
  const start = Date.now();

  const prior = await prisma.school.findUnique({ where: { slug: SCHOOL_SLUG } });
  if (prior) {
    console.log(`  → existing demo school ${prior.id} found, wiping`);
    await prisma.school.delete({ where: { id: prior.id } });
  }

  // School + subscription -------------------------------------------------
  const school = await prisma.school.create({
    data: {
      name: "Sunrise Public School, Pune",
      slug: SCHOOL_SLUG,
      type: SchoolType.SCHOOL,
      board: Board.CBSE,
      city: "Pune",
      state: "Maharashtra",
      address: "Plot 14, Education Lane, Aundh, Pune 411007",
      phone: "02025671234",
      email: "info@sunrise-pune.example",
      logoUrl: dicebear("sunrise-pune"),
      primaryColor: "#7C3AED",
      timezone: "Asia/Kolkata",
    },
  });

  await prisma.subscription.create({
    data: {
      schoolId: school.id,
      tier: SubscriptionTier.PRO,
      status: SubscriptionStatus.TRIAL,
      trialEndsAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
      pricePerStudent: 2500,
      studentCount: 0,
    },
  });

  // Admin -----------------------------------------------------------------
  const admin = await prisma.user.create({
    data: {
      schoolId: school.id,
      firstName: "Demo",
      lastName: "Admin",
      email: "demo@vidiyasetu.app",
      phone: "9999912345",
      role: UserRole.SCHOOL_ADMIN,
      avatarUrl: dicebear("demo-admin-sunrise"),
    },
  });

  // Academic year + classes ----------------------------------------------
  const ay = await prisma.academicYear.create({
    data: {
      schoolId: school.id,
      name: "2025-26",
      startDate: new Date("2025-04-01"),
      endDate: new Date("2026-03-31"),
      isActive: true,
    },
  });

  // Subjects --------------------------------------------------------------
  const subjects = await Promise.all(
    SUBJECTS.map((s) =>
      prisma.subject.create({ data: { schoolId: school.id, code: s.code, name: s.name } })
    )
  );
  const subjectByCode = new Map(subjects.map((s) => [s.code, s]));

  // Teachers --------------------------------------------------------------
  console.log("  → 8 teachers");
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
        email: `${t.firstName.toLowerCase()}.${t.lastName.toLowerCase()}@sunrise-pune.example`,
        role: UserRole.TEACHER,
        avatarUrl: dicebear(`teacher-${t.firstName}-${t.lastName}`),
      },
    });
    const teacher = await prisma.teacher.create({
      data: {
        schoolId: school.id,
        userId: user.id,
        employeeId: `EMP${String(201 + i).padStart(3, "0")}`,
        designation: t.designation,
        qualification: ["M.Sc., B.Ed", "M.A., B.Ed", "M.Sc. Biology, B.Ed", "MCA, B.Ed"][i % 4],
        joinedAt: new Date(`${2014 + i}-06-15`),
      },
    });
    teachers.push({ teacher, user, def: t });
  }

  // Classes (10) + ClassSubjects -----------------------------------------
  console.log("  → 10 classes");
  const classes = await Promise.all(
    CLASSES_DEF.map((c, i) =>
      prisma.class.create({
        data: {
          schoolId: school.id,
          academicYearId: ay.id,
          name: c.name,
          grade: c.grade,
          section: c.section,
          classTeacherId: teachers[i % teachers.length]!.teacher.id,
        },
      })
    )
  );

  for (const cls of classes) {
    const codes =
      cls.grade <= 5
        ? ["ENG", "HIN", "MAR", "MATH", "SCI", "PE"]
        : cls.grade <= 9
        ? ["ENG", "HIN", "MAR", "MATH", "SCI", "SST", "CS", "PE"]
        : ["ENG", "MATH", "PHY", "CHEM", "BIO", "CS", "PE"];
    for (const code of codes) {
      const subj = subjectByCode.get(code);
      if (!subj) continue;
      const teach = teachers.find((tt) => tt.def.subjects.includes(code));
      await prisma.classSubject.create({
        data: { classId: cls.id, subjectId: subj.id, teacherId: teach?.teacher.id ?? null },
      });
    }
  }

  // 200 students ---------------------------------------------------------
  console.log("  → 200 students + parents");
  const students: { id: string; classId: string; fullName: string; grade: number }[] = [];
  let admCounter = 5001;
  for (let s = 0; s < 200; s++) {
    const cls = classes[s % classes.length]!;
    const isMale = s % 2 === 0;
    const first = pick(isMale ? FIRST_M : FIRST_F);
    const last = pick(SUR);
    const fullName = `${first} ${last}`;
    const admissionNo = `SPS${admCounter++}`;
    const stu = await prisma.student.create({
      data: {
        schoolId: school.id,
        classId: cls.id,
        admissionNo,
        rollNo: String(Math.floor(s / classes.length) + 1).padStart(2, "0"),
        firstName: first,
        lastName: last,
        fullName,
        gender: isMale ? Gender.MALE : Gender.FEMALE,
        dob: new Date(2010 + (cls.grade - 5), (s * 17) % 12, ((s * 7) % 28) + 1),
        bloodGroup: pick(["O+", "A+", "B+", "AB+", "O-"] as const),
        avatarUrl: dicebear(`stu-${admissionNo}`),
        address: `Flat ${100 + s}, ${pick(PUNE_AREAS)}, Pune`,
      },
    });
    students.push({ id: stu.id, classId: cls.id, fullName, grade: cls.grade });

    // Father (always primary)
    const father = await prisma.user.create({
      data: {
        schoolId: school.id,
        firstName: pick(FIRST_M),
        lastName: last,
        phone: `97${String(800000000 + s * 31).slice(-10)}`,
        role: UserRole.PARENT,
        avatarUrl: dicebear(`father-${admissionNo}`),
      },
    });
    await prisma.studentParent.create({
      data: { studentId: stu.id, userId: father.id, relation: ParentRelation.FATHER, isPrimary: true },
    });

    if (s % 2 === 0) {
      const mother = await prisma.user.create({
        data: {
          schoolId: school.id,
          firstName: pick(FIRST_F),
          lastName: last,
          phone: `97${String(900000000 + s * 19).slice(-10)}`,
          role: UserRole.PARENT,
          avatarUrl: dicebear(`mother-${admissionNo}`),
        },
      });
      await prisma.studentParent.create({
        data: { studentId: stu.id, userId: mother.id, relation: ParentRelation.MOTHER },
      });
    }
  }

  await prisma.subscription.update({
    where: { schoolId: school.id },
    data: { studentCount: students.length },
  });

  // 60 days of attendance ------------------------------------------------
  console.log("  → 60 days × 200 students attendance (≈12k rows)");
  const attendanceData: {
    schoolId: string; classId: string; studentId: string; date: Date; status: AttendanceStatus;
  }[] = [];
  for (let d = 0; d < 60; d++) {
    const date = new Date();
    date.setDate(date.getDate() - d);
    date.setHours(8, 0, 0, 0);
    if (date.getDay() === 0) continue; // Sunday holiday
    for (const stu of students) {
      const r = rand();
      const status: AttendanceStatus =
        r < 0.92 ? AttendanceStatus.PRESENT
        : r < 0.96 ? AttendanceStatus.ABSENT
        : r < 0.99 ? AttendanceStatus.LATE
        : AttendanceStatus.HALF_DAY;
      attendanceData.push({
        schoolId: school.id, classId: stu.classId, studentId: stu.id, date, status,
      });
    }
  }
  // createMany handles 12k+ in a single round-trip
  await prisma.attendance.createMany({ data: attendanceData, skipDuplicates: true });

  // Fee structures + payments -------------------------------------------
  console.log("  → fee structures + payments");
  const tuition = await prisma.feeStructure.create({
    data: {
      schoolId: school.id, academicYearId: ay.id,
      name: "Tuition Fee · Q3 2025-26", amount: inrToPaise(5000), frequency: FeeFrequency.QUARTERLY,
    },
  });
  const transport = await prisma.feeStructure.create({
    data: {
      schoolId: school.id, academicYearId: ay.id,
      name: "Transport · Q3 2025-26", amount: inrToPaise(1500), frequency: FeeFrequency.QUARTERLY,
    },
  });
  const annual = await prisma.feeStructure.create({
    data: {
      schoolId: school.id, academicYearId: ay.id,
      name: "Annual Charges 2025-26", amount: inrToPaise(18000), frequency: FeeFrequency.ANNUAL,
    },
  });

  let receiptCounter = 50001;
  for (const stu of students) {
    for (const fs of [tuition, transport, annual]) {
      const r = rand();
      let status: PaymentStatus = PaymentStatus.PENDING;
      let paidAmount = 0;
      let paidAt: Date | null = null;
      let method: PaymentMethod | null = null;
      let txnId: string | null = null;
      if (r < 0.6) {
        status = PaymentStatus.PAID;
        paidAmount = fs.amount;
        paidAt = new Date(Date.now() - Math.floor(rand() * 25 * 86400000));
        method = (["CASH", "UPI", "RAZORPAY", "CARD"] as PaymentMethod[])[Math.floor(rand() * 4)]!;
        txnId = "pay_" + Math.floor(rand() * 1e10).toString(36);
      } else if (r < 0.85) {
        status = PaymentStatus.PENDING;
      } else if (r < 0.93) {
        status = PaymentStatus.PARTIAL;
        paidAmount = Math.round(fs.amount * 0.5);
        method = PaymentMethod.CASH;
      }
      const pmt = await prisma.feePayment.create({
        data: {
          schoolId: school.id,
          studentId: stu.id,
          feeStructureId: fs.id,
          amount: status === PaymentStatus.PARTIAL ? Math.round(fs.amount * 0.5) : fs.amount,
          status,
          method,
          txnId,
          dueDate: new Date(Date.now() + 7 * 86400000),
          paidAt,
          notes: status === PaymentStatus.PARTIAL ? `Partial payment · paid ${paidAmount / 100}` : null,
        },
      });
      if (status === PaymentStatus.PAID) {
        await prisma.receipt.create({
          data: {
            schoolId: school.id,
            paymentId: pmt.id,
            receiptNo: `SPS${receiptCounter++}`,
            collectedById: admin.id,
          },
        });
      }
    }
  }

  // 20 homework rows ----------------------------------------------------
  console.log("  → 20 homework + submissions");
  for (let h = 0; h < 20; h++) {
    const tmpl = HOMEWORK_TEMPLATES[h % HOMEWORK_TEMPLATES.length]!;
    const subj = subjectByCode.get(tmpl.sub);
    const cls = classes[h % classes.length]!;
    const teach = teachers.find((tt) => tt.def.subjects.includes(tmpl.sub));
    if (!subj || !teach) continue;
    const hw = await prisma.homework.create({
      data: {
        schoolId: school.id,
        classId: cls.id,
        subjectId: subj.id,
        teacherId: teach.teacher.id,
        authorId: teach.user.id,
        title: tmpl.title,
        description: tmpl.desc,
        attachmentUrls: [],
        dueDate: new Date(Date.now() + Math.floor(rand() * 7) * 86400000),
      },
    });
    const classStudents = students.filter((s) => s.classId === cls.id);
    for (const cs of classStudents) {
      const r = rand();
      const status: HomeworkStatus =
        r < 0.55 ? HomeworkStatus.SUBMITTED
        : r < 0.85 ? HomeworkStatus.ASSIGNED
        : r < 0.95 ? HomeworkStatus.LATE
        : HomeworkStatus.MISSING;
      await prisma.homeworkSubmission.create({
        data: {
          homeworkId: hw.id,
          studentId: cs.id,
          status,
          submittedAt: status === HomeworkStatus.SUBMITTED ? new Date() : null,
        },
      });
    }
  }

  // 3 past exams + results ----------------------------------------------
  console.log("  → 3 past exams + result rows");
  for (let ei = 0; ei < 3; ei++) {
    for (const cls of classes) {
      const examSubjects = subjects.filter((s) =>
        cls.grade <= 9
          ? ["ENG", "HIN", "MAR", "MATH", "SCI", "SST"].includes(s.code)
          : ["ENG", "MATH", "PHY", "CHEM", "BIO"].includes(s.code)
      );
      const teach = teachers[0]!.teacher;
      const examNames = ["Unit Test 1", "Mid-term Exam", "Unit Test 2"];
      const exam = await prisma.exam.create({
        data: {
          schoolId: school.id,
          academicYearId: ay.id,
          classId: cls.id,
          createdById: teach.id,
          name: examNames[ei]!,
          startDate: new Date(Date.now() - (60 - ei * 20) * 86400000),
          endDate: new Date(Date.now() - (50 - ei * 20) * 86400000),
        },
      });
      for (const subj of examSubjects) {
        await prisma.examSubject.create({
          data: { examId: exam.id, subjectId: subj.id, maxMarks: 100, passMarks: 33 },
        });
      }
      const classStudents = students.filter((s) => s.classId === cls.id);
      for (const stu of classStudents) {
        for (const subj of examSubjects) {
          const marks = Math.max(28, Math.min(99, Math.floor(50 + rand() * 50)));
          const grade =
            marks >= 90 ? "A+" : marks >= 80 ? "A" : marks >= 70 ? "B+" : marks >= 60 ? "B" : marks >= 50 ? "C" : marks >= 33 ? "D" : "F";
          await prisma.examResult.create({
            data: { examId: exam.id, studentId: stu.id, subjectId: subj.id, marks, grade },
          });
        }
      }
    }
  }

  // 15 notices ----------------------------------------------------------
  console.log("  → 15 notices");
  for (const n of NOTICES.slice(0, 15)) {
    await prisma.notice.create({
      data: {
        schoolId: school.id,
        authorId: admin.id,
        title: n.title,
        body: n.body,
        audience: n.audience,
        priority: n.priority,
        publishedAt: new Date(Date.now() - Math.floor(rand() * 8) * 86400000),
      },
    });
  }

  const elapsed = ((Date.now() - start) / 1000).toFixed(1);
  console.log(`\n✅ Sunrise Public School ready in ${elapsed}s`);
  console.log(`   School: ${school.name} (${school.id})`);
  console.log(`   Demo login: ${admin.phone}  /  ${admin.email}  (OTP: any 6 digits in dev)`);
  console.log(`   Stats: ${teachers.length} teachers · ${students.length} students · ${classes.length} classes`);
  console.log(`   → Open /dashboard/admin to see it`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
