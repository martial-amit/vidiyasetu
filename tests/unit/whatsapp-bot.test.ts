import { describe, it, expect } from "vitest";
import { findParentContext, parseIntent } from "@/lib/whatsapp-bot";
import { listStudents } from "@/lib/mock-store";

describe("parseIntent", () => {
  it("detects English fee intent", () => {
    const i = parseIntent("how much fees do I owe");
    expect(i.code).toBe("FEES");
    expect(i.language).toBe("en");
  });

  it("detects Hindi fee intent (Roman)", () => {
    const i = parseIntent("kitne fees pending hain");
    expect(i.code).toBe("FEES");
  });

  it("detects Hindi attendance intent via Hindi-exclusive token", () => {
    // "haazri" lives in both Hindi + English keyword buckets (parents
    // commonly Romanise it), so it can't disambiguate language. Use
    // "upasthiti" — Hindi-exclusive — to confirm the language detector.
    const i = parseIntent("upasthiti chahiye");
    expect(i.code).toBe("ATTENDANCE");
    expect(i.language).toBe("hi");
  });

  it("detects Devanagari script as Hindi regardless of keyword match", () => {
    const i = parseIntent("नमस्ते");
    expect(i.language).toBe("hi");
  });

  it("falls through to GREETING on empty input", () => {
    expect(parseIntent("").code).toBe("GREETING");
  });

  it("falls through to UNKNOWN on gibberish", () => {
    expect(parseIntent("xyzzy frobnicate").code).toBe("UNKNOWN");
  });
});

describe("findParentContext", () => {
  it("returns null for a phone with no matching parent", () => {
    expect(findParentContext("0000000000")).toBeNull();
  });

  it("matches a parent by last-10-digit suffix", () => {
    // Pull the demo's first student's primary parent phone, then
    // wrap it with country code variants and confirm lookup works.
    const student = listStudents({ pageSize: 1 }).rows[0]!;
    const primary = student.parents.find((p) => p.isPrimary) ?? student.parents[0]!;
    const phone = primary.phone;
    if (!phone) {
      // Some seeds may have a missing primary phone — bail without
      // failing the test in that case.
      return;
    }
    const ten = phone.replace(/\D/g, "").slice(-10);

    const direct = findParentContext(ten);
    expect(direct?.students.some((s) => s.id === student.id)).toBe(true);

    const withPlus = findParentContext(`+91 ${ten}`);
    expect(withPlus?.students.some((s) => s.id === student.id)).toBe(true);
  });
});
