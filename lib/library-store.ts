/**
 * Library store — book catalogue, issue/return tracking, fines on overdue.
 * v1 is read-mostly: admin can browse the catalogue, see who has what
 * checked out, and mark returns. Parents see what their child has issued.
 */

export type BookCategory =
  | "FICTION"
  | "NON_FICTION"
  | "REFERENCE"
  | "TEXTBOOK"
  | "MAGAZINE"
  | "COMIC";

export interface BookDTO {
  id: string;
  isbn?: string;
  title: string;
  author: string;
  category: BookCategory;
  publisher?: string;
  publishedYear?: number;
  copiesTotal: number;
  copiesAvailable: number;
  shelf: string;
  coverUrl?: string;
  ageGroup: string; // e.g. "8-12 yrs", "11-14 yrs"
  rating?: number; // 0-5
  addedAt: string;
}

export interface IssueDTO {
  id: string;
  bookId: string;
  bookTitle: string;
  studentId: string;
  studentName: string;
  studentClassName: string;
  issuedAt: string;
  dueAt: string;
  returnedAt?: string;
  finePaise?: number;
}

export interface ReservationDTO {
  id: string;
  bookId: string;
  bookTitle: string;
  studentId: string;
  studentName: string;
  studentClassName: string;
  /** Where in the queue this reservation sits (1 = next in line). */
  position: number;
  reservedAt: string;
  /** Becomes set when a copy is freed and held for this student. Auto-expires in 48h. */
  notifiedAt?: string;
  status: "WAITING" | "READY" | "FULFILLED" | "CANCELLED";
}

const BOOKS: BookDTO[] = [
  { id: "bk_1", isbn: "978-0747532699", title: "Harry Potter and the Philosopher's Stone", author: "J.K. Rowling", category: "FICTION", publisher: "Bloomsbury", publishedYear: 1997, copiesTotal: 6, copiesAvailable: 2, shelf: "F-12", ageGroup: "9-13 yrs", rating: 4.8, addedAt: "2023-04-12" },
  { id: "bk_2", isbn: "978-0670052998", title: "Wings of Fire", author: "A.P.J. Abdul Kalam", category: "NON_FICTION", publisher: "Universities Press", publishedYear: 1999, copiesTotal: 4, copiesAvailable: 1, shelf: "B-04", ageGroup: "13+", rating: 4.7, addedAt: "2023-05-20" },
  { id: "bk_3", isbn: "978-8174763594", title: "Malgudi Days", author: "R.K. Narayan", category: "FICTION", publisher: "Indian Thought", publishedYear: 1943, copiesTotal: 5, copiesAvailable: 3, shelf: "F-08", ageGroup: "11+", rating: 4.5, addedAt: "2022-08-18" },
  { id: "bk_4", isbn: "978-0143421245", title: "Train to Pakistan", author: "Khushwant Singh", category: "FICTION", publisher: "Penguin", publishedYear: 1956, copiesTotal: 3, copiesAvailable: 3, shelf: "F-20", ageGroup: "14+", rating: 4.6, addedAt: "2023-01-08" },
  { id: "bk_5", title: "NCERT Mathematics Class 8", author: "NCERT", category: "TEXTBOOK", publisher: "NCERT", publishedYear: 2024, copiesTotal: 50, copiesAvailable: 48, shelf: "T-08-M", ageGroup: "13-14 yrs", addedAt: "2024-04-01" },
  { id: "bk_6", title: "NCERT Science Class 9", author: "NCERT", category: "TEXTBOOK", publisher: "NCERT", publishedYear: 2024, copiesTotal: 50, copiesAvailable: 50, shelf: "T-09-S", ageGroup: "14-15 yrs", addedAt: "2024-04-01" },
  { id: "bk_7", title: "Tinkle Comics Bumper", author: "Tinkle", category: "COMIC", publisher: "ACK Media", publishedYear: 2023, copiesTotal: 8, copiesAvailable: 4, shelf: "C-01", ageGroup: "8-12 yrs", rating: 4.4, addedAt: "2023-09-12" },
  { id: "bk_8", title: "Encyclopedia of India", author: "DK Children", category: "REFERENCE", publisher: "DK", publishedYear: 2020, copiesTotal: 2, copiesAvailable: 2, shelf: "R-15", ageGroup: "10+", rating: 4.3, addedAt: "2022-11-03" },
  { id: "bk_9", title: "The Diary of a Young Girl", author: "Anne Frank", category: "NON_FICTION", publisher: "Penguin", publishedYear: 1947, copiesTotal: 3, copiesAvailable: 1, shelf: "B-07", ageGroup: "12+", rating: 4.7, addedAt: "2023-02-14" },
  { id: "bk_10", title: "Panchatantra Tales", author: "Vishnu Sharma", category: "FICTION", publisher: "Amar Chitra Katha", copiesTotal: 6, copiesAvailable: 5, shelf: "F-02", ageGroup: "6-10 yrs", rating: 4.5, addedAt: "2022-07-22" },
  { id: "bk_11", title: "Chacha Chaudhary Collection", author: "Pran", category: "COMIC", publisher: "Diamond Comics", copiesTotal: 5, copiesAvailable: 2, shelf: "C-03", ageGroup: "7-12 yrs", rating: 4.3, addedAt: "2023-03-15" },
  { id: "bk_12", title: "Rich Dad Poor Dad", author: "Robert Kiyosaki", category: "NON_FICTION", publisher: "Plata", publishedYear: 1997, copiesTotal: 2, copiesAvailable: 0, shelf: "B-22", ageGroup: "14+", rating: 4.4, addedAt: "2023-06-30" },
  { id: "bk_13", title: "India Today (March 2026)", author: "India Today", category: "MAGAZINE", publisher: "Living Media", publishedYear: 2026, copiesTotal: 1, copiesAvailable: 0, shelf: "M-01", ageGroup: "All", addedAt: "2026-03-01" },
  { id: "bk_14", title: "The Boy Who Knew Everything", author: "Sabaa Tahir", category: "FICTION", copiesTotal: 3, copiesAvailable: 3, shelf: "F-44", ageGroup: "11+", rating: 4.5, addedAt: "2024-01-10" },
];

const ISSUE_SEEDS: Array<Omit<IssueDTO, "issuedAt" | "dueAt"> & { issuedDaysAgo: number; dueInDays: number }> = [
  { id: "iss_1", bookId: "bk_1", bookTitle: "Harry Potter and the Philosopher's Stone", studentId: "stu_demo_1", studentName: "Aarav Sharma", studentClassName: "Grade 6-A", issuedDaysAgo: 8, dueInDays: 6 },
  { id: "iss_2", bookId: "bk_2", bookTitle: "Wings of Fire", studentId: "stu_demo_2", studentName: "Diya Verma", studentClassName: "Grade 9-B", issuedDaysAgo: 16, dueInDays: -2, finePaise: 1000 },
  { id: "iss_3", bookId: "bk_7", bookTitle: "Tinkle Comics Bumper", studentId: "stu_demo_3", studentName: "Rohan Singh", studentClassName: "Grade 4-A", issuedDaysAgo: 4, dueInDays: 10 },
  { id: "iss_4", bookId: "bk_12", bookTitle: "Rich Dad Poor Dad", studentId: "stu_demo_4", studentName: "Anika Gupta", studentClassName: "Grade 11-A", issuedDaysAgo: 22, dueInDays: -8, finePaise: 4000 },
];

function buildIssues(): IssueDTO[] {
  const now = Date.now();
  return ISSUE_SEEDS.map(({ issuedDaysAgo, dueInDays, ...rest }) => ({
    ...rest,
    issuedAt: new Date(now - issuedDaysAgo * 86400000).toISOString(),
    dueAt: new Date(now + dueInDays * 86400000).toISOString(),
  }));
}

const ISSUES: IssueDTO[] = buildIssues();

const RESERVATIONS: ReservationDTO[] = (function seed() {
  const now = Date.now();
  return [
    {
      id: "rsv_1",
      bookId: "bk_12",
      bookTitle: "Rich Dad Poor Dad",
      studentId: "stu_demo_5",
      studentName: "Vihaan Singh",
      studentClassName: "Grade 11-A",
      position: 1,
      reservedAt: new Date(now - 3 * 86400000).toISOString(),
      status: "WAITING" as const,
    },
    {
      id: "rsv_2",
      bookId: "bk_12",
      bookTitle: "Rich Dad Poor Dad",
      studentId: "stu_demo_6",
      studentName: "Aanya Singh",
      studentClassName: "Grade 11-B",
      position: 2,
      reservedAt: new Date(now - 1 * 86400000).toISOString(),
      status: "WAITING" as const,
    },
  ];
})();

export function listBooks(filter?: { category?: BookCategory | "all"; search?: string }) {
  let rows = BOOKS.slice();
  if (filter?.category && filter.category !== "all") rows = rows.filter((b) => b.category === filter.category);
  if (filter?.search) {
    const q = filter.search.trim().toLowerCase();
    rows = rows.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        (b.isbn ?? "").includes(q)
    );
  }
  return rows;
}

export function listActiveIssues() {
  return ISSUES.filter((i) => !i.returnedAt).sort((a, b) => a.dueAt.localeCompare(b.dueAt));
}

export function listOverdueIssues() {
  const now = new Date().toISOString();
  return ISSUES.filter((i) => !i.returnedAt && i.dueAt < now);
}

export function getLibraryStats() {
  const totalBooks = BOOKS.length;
  const totalCopies = BOOKS.reduce((s, b) => s + b.copiesTotal, 0);
  const issued = BOOKS.reduce((s, b) => s + (b.copiesTotal - b.copiesAvailable), 0);
  const overdue = listOverdueIssues().length;
  const totalFinesPaise = ISSUES.reduce((s, i) => s + (i.finePaise ?? 0), 0);
  const activeReservations = RESERVATIONS.filter((r) => r.status === "WAITING" || r.status === "READY").length;
  return { totalBooks, totalCopies, issued, overdue, totalFinesPaise, activeReservations };
}

// ----- Reservations -----------------------------------------------------

export function listReservations(filter?: { status?: ReservationDTO["status"] | "active" }) {
  let rows = RESERVATIONS.slice();
  if (filter?.status === "active") rows = rows.filter((r) => r.status === "WAITING" || r.status === "READY");
  else if (filter?.status) rows = rows.filter((r) => r.status === filter.status);
  return rows.sort((a, b) => a.bookId.localeCompare(b.bookId) || a.position - b.position);
}

export function listReservationsForBook(bookId: string) {
  return RESERVATIONS.filter((r) => r.bookId === bookId && (r.status === "WAITING" || r.status === "READY"))
    .sort((a, b) => a.position - b.position);
}

export function listReservationsForStudent(studentId: string) {
  return RESERVATIONS.filter(
    (r) => r.studentId === studentId && (r.status === "WAITING" || r.status === "READY")
  ).sort((a, b) => a.reservedAt.localeCompare(b.reservedAt));
}

export class ReservationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ReservationError";
  }
}

export function reserveBook(input: {
  bookId: string;
  studentId: string;
  studentName: string;
  studentClassName: string;
}): ReservationDTO {
  const book = BOOKS.find((b) => b.id === input.bookId);
  if (!book) throw new ReservationError("Book not found");

  const existing = RESERVATIONS.find(
    (r) =>
      r.bookId === input.bookId &&
      r.studentId === input.studentId &&
      (r.status === "WAITING" || r.status === "READY")
  );
  if (existing) throw new ReservationError("Already in queue for this book");

  const queue = RESERVATIONS.filter(
    (r) => r.bookId === input.bookId && (r.status === "WAITING" || r.status === "READY")
  );
  const position = queue.length + 1;

  const rsv: ReservationDTO = {
    id: `rsv_${Math.random().toString(36).slice(2, 8)}`,
    bookId: book.id,
    bookTitle: book.title,
    studentId: input.studentId,
    studentName: input.studentName,
    studentClassName: input.studentClassName,
    position,
    reservedAt: new Date().toISOString(),
    status: "WAITING",
  };
  RESERVATIONS.push(rsv);

  // If a copy is currently available, immediately mark this reservation READY.
  if (book.copiesAvailable > 0 && position === 1) {
    rsv.status = "READY";
    rsv.notifiedAt = new Date().toISOString();
  }
  return rsv;
}

export function cancelReservation(reservationId: string): boolean {
  const rsv = RESERVATIONS.find((r) => r.id === reservationId);
  if (!rsv) return false;
  if (rsv.status === "FULFILLED" || rsv.status === "CANCELLED") return false;
  rsv.status = "CANCELLED";
  // Re-number the queue for the same book.
  const queue = RESERVATIONS.filter(
    (r) => r.bookId === rsv.bookId && (r.status === "WAITING" || r.status === "READY")
  ).sort((a, b) => a.position - b.position);
  queue.forEach((r, i) => (r.position = i + 1));
  return true;
}

export function fulfillNextReservation(bookId: string): ReservationDTO | null {
  const next = RESERVATIONS.filter(
    (r) => r.bookId === bookId && (r.status === "WAITING" || r.status === "READY")
  ).sort((a, b) => a.position - b.position)[0];
  if (!next) return null;
  next.status = "FULFILLED";
  return next;
}

export const BOOK_CATEGORY_LABEL: Record<BookCategory, string> = {
  FICTION: "Fiction",
  NON_FICTION: "Non-fiction",
  REFERENCE: "Reference",
  TEXTBOOK: "Textbook",
  MAGAZINE: "Magazine",
  COMIC: "Comic",
};

export const BOOK_CATEGORY_TONES: Record<BookCategory, string> = {
  FICTION: "bg-violet-500/10 text-violet-700 border-violet-500/20",
  NON_FICTION: "bg-blue-500/10 text-blue-700 border-blue-500/20",
  REFERENCE: "bg-cyan-500/10 text-cyan-700 border-cyan-500/20",
  TEXTBOOK: "bg-amber-500/10 text-amber-700 border-amber-500/20",
  MAGAZINE: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20",
  COMIC: "bg-rose-500/10 text-rose-700 border-rose-500/20",
};
