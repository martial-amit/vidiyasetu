import { describe, it, expect } from "vitest";
import {
  bulkCreateStudents,
  createStudent,
  listClasses,
  normaliseIndianPhone,
  StudentValidationError,
} from "@/lib/mock-store";

const aClass = () => listClasses()[0]!;

function makeInput(overrides: Partial<Parameters<typeof createStudent>[0]> = {}): Parameters<typeof createStudent>[0] {
  return {
    firstName: "Aarav",
    lastName: "Sharma",
    classId: aClass().id,
    admissionNo: `TEST${Math.floor(Math.random() * 1_000_000_000)}`,
    parents: [
      { name: "Rajesh Sharma", phone: "9876543210", relation: "FATHER", isPrimary: true },
    ],
    ...overrides,
  };
}

describe("normaliseIndianPhone (mock-store re-export)", () => {
  it("re-export matches india-format behaviour for the canonical inputs", () => {
    expect(normaliseIndianPhone("9876543210")).toBe("9876543210");
    expect(normaliseIndianPhone("+91 98765 43210")).toBe("9876543210");
    expect(normaliseIndianPhone(null)).toBeNull();
  });
});

describe("createStudent validation", () => {
  it("rejects empty first name", () => {
    expect(() => createStudent(makeInput({ firstName: "  " }))).toThrow(StudentValidationError);
  });

  it("rejects empty admission number", () => {
    expect(() => createStudent(makeInput({ admissionNo: "" }))).toThrow(StudentValidationError);
  });

  it("rejects duplicate admission numbers (case-insensitive, whitespace-stripped)", () => {
    const adm = `TESTDUP${Math.floor(Math.random() * 1_000_000)}`;
    createStudent(makeInput({ admissionNo: adm }));
    // Same number, different case + spaces — should still collide.
    expect(() =>
      createStudent(makeInput({ admissionNo: ` ${adm.toLowerCase()} ` }))
    ).toThrow(StudentValidationError);
  });

  it("rejects parents with malformed phone numbers (length check)", () => {
    // mock-store's normaliseIndianPhone validates length only;
    // the stricter 6/7/8/9-first-digit rule lives on india-format
    // and is exercised in india-format.test.ts.
    expect(() =>
      createStudent(
        makeInput({
          parents: [
            { name: "Father", phone: "12345", relation: "FATHER", isPrimary: true },
          ],
        })
      )
    ).toThrow(/INVALID_PHONE|valid 10-digit/i);
  });

  it("requires at least one parent", () => {
    expect(() => createStudent(makeInput({ parents: [] }))).toThrow(/MISSING_PARENT|parent contact/i);
  });

  it("normalises phone to 10 digits and trims names", () => {
    const created = createStudent(
      makeInput({
        firstName: "  Aarav  ",
        lastName: "  Sharma  ",
        parents: [
          { name: "  Rajesh  ", phone: "+91 98765 43210", relation: "FATHER", isPrimary: true },
        ],
      })
    );
    expect(created.firstName).toBe("Aarav");
    expect(created.lastName).toBe("Sharma");
    expect(created.parents[0]!.phone).toBe("9876543210");
    expect(created.parents[0]!.name).toBe("Rajesh");
  });

  it("auto-flags first parent as primary if none was", () => {
    const created = createStudent(
      makeInput({
        parents: [
          { name: "Father", phone: "9876543210", relation: "FATHER", isPrimary: false },
          { name: "Mother", phone: "9876543211", relation: "MOTHER", isPrimary: false },
        ],
      })
    );
    expect(created.parents[0]!.isPrimary).toBe(true);
  });
});

describe("bulkCreateStudents partial-success behaviour", () => {
  it("returns per-row failures without aborting the batch", () => {
    const goodAdm = `TESTGOOD${Math.floor(Math.random() * 1_000_000)}`;
    const badRow = makeInput({ firstName: "" });
    const goodRow = makeInput({ admissionNo: goodAdm });
    const result = bulkCreateStudents([badRow, goodRow]);
    expect(result.created.length).toBe(1);
    expect(result.failed.length).toBe(1);
    expect(result.failed[0]!.rowIndex).toBe(0);
    expect(result.failed[0]!.code).toBe("MISSING_FIRST_NAME");
  });

  it("flags in-batch admission-no duplicates with a clear reason", () => {
    const adm = `TESTBATCHDUP${Math.floor(Math.random() * 1_000_000)}`;
    const result = bulkCreateStudents([
      makeInput({ admissionNo: adm }),
      makeInput({ admissionNo: adm }),
    ]);
    expect(result.created.length).toBe(1);
    expect(result.failed.length).toBe(1);
    expect(result.failed[0]!.code).toBe("DUPLICATE_ADMISSION_NO");
  });
});
