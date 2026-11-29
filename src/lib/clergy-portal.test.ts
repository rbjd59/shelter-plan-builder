import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { bookletUrl, clergyProfileSchema, clergyQuestionSchema, clergyReplySchema, deliverySchema } from "./clergy-portal";

const record = { parish_name: "Saint Mary", city: "Miami", language: "en", status: "sent", received_on: null };
describe("clergy delivery rules", () => {
  it("requires a parish name", () => expect(deliverySchema.safeParse({ ...record, parish_name: "  " }).success).toBe(false));
  it("requires a real date for received booklets", () => {
    expect(deliverySchema.safeParse({ ...record, status: "received", received_on: null }).success).toBe(false);
    expect(deliverySchema.safeParse({ ...record, status: "received", received_on: "2026-02-30" }).success).toBe(false);
    expect(deliverySchema.safeParse({ ...record, status: "received", received_on: "2026-11-29" }).success).toBe(true);
  });
  it("does not mark a sent booklet as received", () => expect(deliverySchema.safeParse({ ...record, received_on: "2026-11-29" }).success).toBe(false));
  it("supports all three booklet languages", () => {
    for (const language of ["en", "es", "ht"]) expect(deliverySchema.parse({ ...record, language }).language).toBe(language);
    expect(deliverySchema.safeParse({ ...record, language: "fr" }).success).toBe(false);
  });
});
describe("clergy questions", () => {
  it("requires a clergy name and parish affiliation for a saved profile", () => {
    expect(clergyProfileSchema.safeParse({ clergy_name: "", parish_affiliation: "St Mary" }).success).toBe(false);
    expect(clergyProfileSchema.safeParse({ clergy_name: "Father Test", parish_affiliation: "" }).success).toBe(false);
    expect(clergyProfileSchema.parse({ clergy_name: "Father Test", parish_affiliation: "St Mary" })).toEqual({ clergy_name: "Father Test", parish_affiliation: "St Mary" });
  });
  it("rejects empty and oversized questions", () => {
    expect(clergyQuestionSchema.safeParse({ language: "en", question: " " }).success).toBe(false);
    expect(clergyQuestionSchema.safeParse({ language: "en", question: "a".repeat(2001) }).success).toBe(false);
  });
  it("requires a specific question and nonempty reply", () => {
    expect(clergyReplySchema.safeParse({ id: "not-an-id", reply: "Thank you" }).success).toBe(false);
    expect(clergyReplySchema.safeParse({ id: "cf7b1363-eddb-4c56-bdc4-c389bb604269", reply: " " }).success).toBe(false);
  });
});
describe("booklet downloads", () => {
  for (const lang of ["en", "es", "ht"] as const) {
    for (const format of ["reading", "print"] as const) {
      it(`serves the ${lang} ${format} v4 PDF`, () => {
        const bytes = readFileSync(`public${bookletUrl(lang, format)}`);
        expect(bytes.subarray(0, 5).toString()).toBe("%PDF-");
        expect(bytes.length).toBeGreaterThan(100_000);
      });
    }
  }
});