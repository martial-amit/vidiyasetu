/**
 * Terminology adapter. The same product surfaces different vocabulary for
 * schools and colleges so each user base sees familiar copy.
 *
 *   schools:  "Class 10-A", "Teacher",  "Principal", "Parents"
 *   colleges: "Course",     "Faculty",  "Director",  "Guardians"
 *
 * Use `terms(type).class.singular` instead of hardcoding "Class". Keep this
 * adapter the only source of truth so a future switch to a third org type
 * (coaching, training centre…) is a one-file change.
 */

import type { OrganisationType } from "./types";

export interface Term {
  singular: string;
  plural: string;
}

export interface OrgTerms {
  /** What the institution itself is called. */
  org: Term;
  /** Smallest grouping of students taught together. */
  class: Term;
  /** Person who teaches. */
  teacher: Term;
  /** Top admin / head. */
  principal: Term;
  /** Person who studies. */
  student: Term;
  /** Person responsible for the student outside the institution. */
  parent: Term;
  /** Process of taking a student in. */
  admission: Term;
  /** Subdivision under a class (section A, B, C…) — only meaningful for schools. */
  section: Term;
  /** Term used for academic period. */
  academicYear: Term;
  /** Where the institution physically operates. */
  campus: Term;
}

const SCHOOL_TERMS: OrgTerms = {
  org: { singular: "School", plural: "Schools" },
  class: { singular: "Class", plural: "Classes" },
  teacher: { singular: "Teacher", plural: "Teachers" },
  principal: { singular: "Principal", plural: "Principals" },
  student: { singular: "Student", plural: "Students" },
  parent: { singular: "Parent", plural: "Parents" },
  admission: { singular: "Admission", plural: "Admissions" },
  section: { singular: "Section", plural: "Sections" },
  academicYear: { singular: "Academic year", plural: "Academic years" },
  campus: { singular: "Campus", plural: "Campuses" },
};

const COLLEGE_TERMS: OrgTerms = {
  org: { singular: "College", plural: "Colleges" },
  class: { singular: "Course", plural: "Courses" },
  teacher: { singular: "Faculty", plural: "Faculty" },
  principal: { singular: "Director", plural: "Directors" },
  student: { singular: "Student", plural: "Students" },
  parent: { singular: "Guardian", plural: "Guardians" },
  admission: { singular: "Admission", plural: "Admissions" },
  // Colleges typically use "section/division/group" interchangeably; "Division"
  // is the most college-appropriate.
  section: { singular: "Division", plural: "Divisions" },
  academicYear: { singular: "Academic year", plural: "Academic years" },
  campus: { singular: "Campus", plural: "Campuses" },
};

export function terms(type: OrganisationType): OrgTerms {
  return type === "COLLEGE" ? COLLEGE_TERMS : SCHOOL_TERMS;
}

/** Capitalise once, when assembling display labels. */
export function cap(t: string) {
  return t.charAt(0).toUpperCase() + t.slice(1);
}
