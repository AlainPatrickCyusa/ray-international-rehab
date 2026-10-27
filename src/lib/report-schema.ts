import { z } from "zod";

const base = {
  report_type: z.string().min(1).max(60),
  priority: z.enum(["low", "normal", "high", "urgent"]),
  patient_id: z.string().transform((v) => v || null),
};
// Drafts may be incomplete; sending requires a full report.
export const draftReportSchema = z.object({
  ...base,
  title: z.string().trim().max(200).transform((v) => v || "Untitled draft"),
  content: z.string().trim().max(20000),
});
export const sendReportSchema = z.object({
  ...base,
  title: z.string().trim().min(3, "Title required").max(200),
  content: z.string().trim().min(10, "Please write the report content").max(20000),
});
