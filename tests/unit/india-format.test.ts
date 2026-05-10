import { describe, it, expect } from "vitest";
import {
  rupees,
  rupeesCompact,
  paiseToRupees,
  paiseInWords,
  rupeesInWords,
  inrNumber,
  indianDate,
  indianRelativeDate,
  academicYearOf,
  academicQuarter,
  academicTerm,
  academicYearRange,
  normaliseIndianPhone,
  isValidIndianPhone,
  formatIndianPhone,
  phoneLinks,
  isValidIndianPincode,
} from "@/lib/india-format";

describe("rupees", () => {
  it("formats rupees with the Indian comma system", () => {
    expect(rupees(0)).toBe("₹0");
    expect(rupees(999)).toBe("₹999");
    expect(rupees(99_999)).toBe("₹99,999");
    expect(rupees(1_00_000)).toBe("₹1,00,000");
    expect(rupees(1_25_50_000)).toBe("₹1,25,50,000");
  });

  it("rounds half-rupees to the nearest integer", () => {
    expect(rupees(99.4)).toBe("₹99");
    expect(rupees(99.5)).toBe("₹100");
  });

  it("returns a safe default for non-finite input", () => {
    expect(rupees(Number.NaN)).toBe("₹0");
    expect(rupees(Number.POSITIVE_INFINITY)).toBe("₹0");
  });
});

describe("rupeesCompact", () => {
  it("uses lakh / crore vocabulary at the right thresholds", () => {
    expect(rupeesCompact(999)).toBe("₹999");
    expect(rupeesCompact(99_999)).toBe("₹99,999");
    expect(rupeesCompact(1_00_000)).toBe("₹1L");
    expect(rupeesCompact(2_50_000)).toBe("₹2.5L");
    expect(rupeesCompact(99_99_999)).toBe("₹100L");
    expect(rupeesCompact(1_00_00_000)).toBe("₹1Cr");
    expect(rupeesCompact(1_50_00_000)).toBe("₹1.5Cr");
  });

  it("preserves sign for negative values", () => {
    expect(rupeesCompact(-1_50_000)).toBe("-₹1.5L");
  });

  it("trims trailing zeros from the decimal part", () => {
    // 2,00,000 = 2L exactly — should NOT show as "₹2.00L"
    expect(rupeesCompact(2_00_000)).toBe("₹2L");
  });
});

describe("paiseToRupees", () => {
  it("converts paise to rupees with 2 decimals always", () => {
    expect(paiseToRupees(0)).toBe("₹0.00");
    expect(paiseToRupees(12500)).toBe("₹125.00");
    expect(paiseToRupees(12550)).toBe("₹125.50");
    expect(paiseToRupees(100)).toBe("₹1.00");
  });
});

describe("paiseInWords / rupeesInWords", () => {
  it("returns the legal-doc form 'Rupees ... Only'", () => {
    expect(paiseInWords(0)).toBe("Rupees Zero Only");
    expect(paiseInWords(100)).toBe("Rupees One Only");
    // 25_000 paise = ₹250 = "Two Hundred Fifty"
    expect(paiseInWords(25_000)).toBe("Rupees Two Hundred Fifty Only");
    // 255_050 paise = ₹2,550.50 = "Two Thousand Five Hundred Fifty + 50 Paise"
    expect(paiseInWords(255_050)).toBe(
      "Rupees Two Thousand Five Hundred Fifty and Fifty Paise Only"
    );
  });

  it("handles crore + lakh + thousand stacks", () => {
    // 1,23,45,678 paise = ₹1,23,456.78 = "One Lakh Twenty Three Thousand Four Hundred Fifty Six and Seventy Eight Paise"
    expect(paiseInWords(1_23_45_678)).toContain("One Lakh");
    expect(paiseInWords(1_23_45_678)).toContain("Twenty Three Thousand");
    expect(paiseInWords(1_23_45_678)).toContain("Seventy Eight Paise");
  });

  it("rupeesInWords matches paiseInWords for whole rupees", () => {
    expect(rupeesInWords(2550)).toBe(paiseInWords(2_550_00));
  });

  it("prefixes 'Minus' for negative amounts", () => {
    expect(paiseInWords(-100)).toMatch(/^Minus /);
  });
});

describe("inrNumber", () => {
  it("formats whole numbers with Indian commas", () => {
    expect(inrNumber(0)).toBe("0");
    expect(inrNumber(1_00_000)).toBe("1,00,000");
    expect(inrNumber(1_25_50_000)).toBe("1,25,50,000");
  });
});

describe("indianDate", () => {
  it("renders day month year by default", () => {
    expect(indianDate("2026-05-10")).toBe("10 May 2026");
  });

  it("compact mode drops the year", () => {
    expect(indianDate("2026-05-10", { compact: true })).toBe("10 May");
  });

  it("numeric mode produces DD/MM/YYYY", () => {
    expect(indianDate("2026-05-10", { numeric: true })).toBe("10/05/2026");
    expect(indianDate("2026-01-05", { numeric: true })).toBe("05/01/2026");
  });

  it("returns empty string on invalid input", () => {
    expect(indianDate("not-a-date")).toBe("");
  });
});

describe("indianRelativeDate", () => {
  it("recognises today / yesterday / tomorrow", () => {
    const today = new Date();
    today.setHours(12, 0, 0, 0);
    expect(indianRelativeDate(today)).toBe("Today");
    const tomorrow = new Date(today.getTime() + 86400000);
    expect(indianRelativeDate(tomorrow)).toBe("Tomorrow");
    const yesterday = new Date(today.getTime() - 86400000);
    expect(indianRelativeDate(yesterday)).toBe("Yesterday");
  });

  it("uses 'In N days' / 'N days ago' inside the week", () => {
    const today = new Date();
    today.setHours(12, 0, 0, 0);
    const inThree = new Date(today.getTime() + 3 * 86400000);
    expect(indianRelativeDate(inThree)).toBe("In 3 days");
  });

  it("falls back to absolute date beyond a week", () => {
    const today = new Date();
    today.setHours(12, 0, 0, 0);
    const inMonth = new Date(today.getTime() + 30 * 86400000);
    expect(indianRelativeDate(inMonth)).toMatch(/\d{4}/); // includes the year
  });
});

describe("academicYearOf", () => {
  it("rolls over in April", () => {
    expect(academicYearOf(new Date("2026-03-31"))).toBe("2025-26");
    expect(academicYearOf(new Date("2026-04-01"))).toBe("2026-27");
    expect(academicYearOf(new Date("2026-12-31"))).toBe("2026-27");
    expect(academicYearOf(new Date("2027-01-15"))).toBe("2026-27");
  });
});

describe("academicQuarter", () => {
  it("Q1 = Apr-Jun, Q2 = Jul-Sep, Q3 = Oct-Dec, Q4 = Jan-Mar", () => {
    expect(academicQuarter(new Date("2026-05-01")).code).toBe("Q1");
    expect(academicQuarter(new Date("2026-08-15")).code).toBe("Q2");
    expect(academicQuarter(new Date("2026-11-20")).code).toBe("Q3");
    expect(academicQuarter(new Date("2027-02-10")).code).toBe("Q4");
  });

  it("attaches the right academic-year label to each quarter", () => {
    // Feb 2027 → Q4 of academic year 2026-27
    expect(academicQuarter(new Date("2027-02-10")).year).toBe("2026-27");
  });
});

describe("academicTerm", () => {
  it("Term 1 = Apr-Sep, Term 2 = Oct-Mar", () => {
    expect(academicTerm(new Date("2026-04-01")).code).toBe("TERM_1");
    expect(academicTerm(new Date("2026-09-30")).code).toBe("TERM_1");
    expect(academicTerm(new Date("2026-10-01")).code).toBe("TERM_2");
    expect(academicTerm(new Date("2027-03-31")).code).toBe("TERM_2");
  });
});

describe("academicYearRange", () => {
  it("returns valid ISO bounds for the academic year", () => {
    const r = academicYearRange(new Date("2026-06-15"));
    expect(r.label).toBe("2026-27");
    // toISOString() converts the local-time Date to UTC, so the day
    // shifts by up to ±1 depending on the runner's timezone. We assert
    // the year + month, which the timezone never changes.
    expect(r.startISO).toMatch(/^2026-(03|04)-/);
    expect(r.endISO).toMatch(/^2027-(03|04)-/);
  });
});

describe("normaliseIndianPhone", () => {
  it("accepts every common shape and returns 10 digits", () => {
    expect(normaliseIndianPhone("9876543210")).toBe("9876543210");
    expect(normaliseIndianPhone("+91 9876543210")).toBe("9876543210");
    expect(normaliseIndianPhone("+91 98765 43210")).toBe("9876543210");
    expect(normaliseIndianPhone("(+91) 98765-43210")).toBe("9876543210");
    expect(normaliseIndianPhone("91-9876543210")).toBe("9876543210");
    expect(normaliseIndianPhone("09876543210")).toBe("9876543210");
    expect(normaliseIndianPhone("0919876543210")).toBe("9876543210");
  });

  it("rejects non-Indian-mobile-shaped input", () => {
    expect(normaliseIndianPhone("12345")).toBeNull();
    expect(normaliseIndianPhone("5876543210")).toBeNull(); // first digit must be 6/7/8/9
    expect(normaliseIndianPhone("0876543210")).toBeNull(); // 0 first digit invalid (and length wrong)
    expect(normaliseIndianPhone(null)).toBeNull();
    expect(normaliseIndianPhone(undefined)).toBeNull();
    expect(normaliseIndianPhone("")).toBeNull();
  });
});

describe("isValidIndianPhone + formatIndianPhone", () => {
  it("validity matches normalisation success", () => {
    expect(isValidIndianPhone("9876543210")).toBe(true);
    expect(isValidIndianPhone("+91 98765 43210")).toBe(true);
    expect(isValidIndianPhone("5876543210")).toBe(false);
  });

  it("formats to '+91 98765 43210' on valid input", () => {
    expect(formatIndianPhone("9876543210")).toBe("+91 98765 43210");
    expect(formatIndianPhone("+91 9876543210")).toBe("+91 98765 43210");
  });

  it("returns the raw input when invalid", () => {
    expect(formatIndianPhone("garbage")).toBe("garbage");
  });
});

describe("phoneLinks", () => {
  it("builds tel: + wa.me URLs for valid input", () => {
    expect(phoneLinks("+91 9876543210")).toEqual({
      tel: "tel:+919876543210",
      whatsapp: "https://wa.me/919876543210",
    });
  });

  it("returns nulls for invalid input", () => {
    expect(phoneLinks("12345")).toEqual({ tel: null, whatsapp: null });
  });
});

describe("isValidIndianPincode", () => {
  it("requires 6 digits with a 1-9 first digit", () => {
    expect(isValidIndianPincode("141008")).toBe(true);
    expect(isValidIndianPincode("110001")).toBe(true);
    expect(isValidIndianPincode("014100")).toBe(false); // starts with 0
    expect(isValidIndianPincode("12345")).toBe(false); // 5 digits
    expect(isValidIndianPincode("1234567")).toBe(false); // 7 digits
    expect(isValidIndianPincode("abcdef")).toBe(false);
    expect(isValidIndianPincode(null)).toBe(false);
    expect(isValidIndianPincode("")).toBe(false);
  });
});
