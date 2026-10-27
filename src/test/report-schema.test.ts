import { describe, it, expect } from "vitest";
import { draftReportSchema, sendReportSchema } from "@/lib/report-schema";

const base = { report_type: "Progress note", priority: "normal", patient_id: "" };

describe("report drafts", () => {
  it("allows saving an unfinished draft", () => {
    expect(draftReportSchema.safeParse({ ...base, title: "", content: "" }).success).toBe(true);
  });
  it("requires full content before sending to admin", () => {
    expect(sendReportSchema.safeParse({ ...base, title: "Week 1", content: "short" }).success).toBe(false);
  });
});
