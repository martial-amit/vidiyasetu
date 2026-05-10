import { describe, it, expect } from "vitest";
import { friendly, friendlyFromError } from "@/lib/friendly-error";
import { FeeCollectionError } from "@/lib/fees-store";
import { StudentValidationError } from "@/lib/mock-store";
import { QuotaExceededError } from "@/lib/quotas";

describe("friendly", () => {
  it("returns the canonical title + description for known keys", () => {
    const e = friendly("FEES_OVERPAYMENT");
    expect(e.title).toMatch(/Amount due se zyada hai/);
    expect(e.retryable).toBe(false);
  });

  it("supports overrides for one-off tweaks", () => {
    const e = friendly("NETWORK", { description: "Custom hint" });
    expect(e.title).toBe("Internet connection nahi mil raha");
    expect(e.description).toBe("Custom hint");
  });
});

describe("friendlyFromError — domain errors", () => {
  it("maps FeeCollectionError(INVALID_AMOUNT)", () => {
    const fce = new FeeCollectionError("INVALID_AMOUNT", "INVALID_AMOUNT: bad amount", { receivedAmount: 0 });
    expect(friendlyFromError(fce).title).toMatch(/Amount sahi nahi hai/);
  });

  it("maps FeeCollectionError(OVERPAYMENT)", () => {
    const fce = new FeeCollectionError("OVERPAYMENT", "OVERPAYMENT: exceeds total due", { dueTotal: 50000 });
    expect(friendlyFromError(fce).title).toMatch(/Amount due se zyada hai/);
  });

  it("maps StudentValidationError(DUPLICATE_ADMISSION_NO)", () => {
    const sve = new StudentValidationError("DUPLICATE_ADMISSION_NO", "DUPLICATE_ADMISSION_NO: admission number DAV1234 already taken");
    expect(friendlyFromError(sve).title).toMatch(/Admission number pehle se/);
  });

  it("maps StudentValidationError(INVALID_PHONE)", () => {
    const sve = new StudentValidationError("INVALID_PHONE", "INVALID_PHONE: parent phone is not valid");
    expect(friendlyFromError(sve).title).toMatch(/Phone number sahi nahi hai/);
  });

  it("maps QuotaExceededError", () => {
    const qe = new QuotaExceededError("whatsappMonth", 30000, 30000);
    expect(friendlyFromError(qe).title).toMatch(/Plan limit poori ho gayi/);
  });
});

describe("friendlyFromError — generic patterns", () => {
  it("detects network failures", () => {
    expect(friendlyFromError(new Error("Failed to fetch")).title).toMatch(/Internet/);
    expect(friendlyFromError(new Error("network error")).title).toMatch(/Internet/);
  });

  it("detects timeouts", () => {
    expect(friendlyFromError(new Error("Request timed out")).title).toMatch(/Server jawab nahi de raha/);
  });

  it("detects unauthorized", () => {
    expect(friendlyFromError(new Error("401 unauthorized")).title).toMatch(/Session expire/);
  });

  it("detects rate limits", () => {
    expect(friendlyFromError(new Error("rate limit exceeded")).title).toMatch(/Bahut zyada try/);
  });

  it("falls back to GENERIC for unknown errors", () => {
    expect(friendlyFromError(new Error("¯\\_(ツ)_/¯")).title).toMatch(/Kuch galat ho gaya/);
  });

  it("handles non-Error values without crashing", () => {
    expect(friendlyFromError(null).title).toBe(friendly("GENERIC").title);
    expect(friendlyFromError(undefined).title).toBe(friendly("GENERIC").title);
    expect(friendlyFromError("string error").title).toBe(friendly("GENERIC").title);
  });
});
