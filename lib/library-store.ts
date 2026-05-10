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

const ISSUES: IssueDTO[] = [
  {
    id: "iss_1",
    bookId: "bk_1",
    bookTitle: "Harry Potter and the Philosopher's Stone",
    studentId: "stu_demo_1",
    studentName: "Aarav Sharma",
    studentClassName: "Grade 6-A",
    issuedAt: new Date(Date.now() - 8 * 86400000).toISOString(),
    dueAt: new Date(Date.now() + 6 * 86400000).toISOString(),
  },
  {
    id: "iss_2",
    bookId: "bk_2",
    bookTitle: "Wings of Fire",
    studentId: "stu_demo_2",
    studentName: "Diya Verma",
    studentClassName: "Grade 9-B",
    issuedAt: new Date(Date.now() - 16 * 86400000).toISOString(),
    dueAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    finePaise: 1000,
  },
  {
    id: "iss_3",
    bookId: "bk_7",
    bookTitle: "Tinkle Comics Bumper",
    studentId: "stu_demo_3",
    studentName: "Rohan Singh",
    studentClassName: "Grade 4-A",
    issuedAt: new Date(Date.now() - 4 * 86400000).toISOString(),
    dueAt: new Date(Date.now() + 10 * 86400000).toISOString(),
  },
  {
    id: "iss_4",
    bookId: "bk_12",
    bookTitle: "Rich Dad Poor Dad",
    studentId: "stu_demo_4",
    studentName: "Anika Gupta",
    studentClassName: "Grade 11-A",
    issuedAt: new Date(Date.now() - 22 * 86400000).toISOString(),
    dueAt: new Date(Date.now() - 8 * 86400000).toISOString(),
    finePaise: 4000,
  },
];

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
  return { totalBooks, totalCopies, issued, overdue, totalFinesPaise };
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
