import { describe, expect, it } from "vitest";
import { doctorSchema, documentSchema, patientSchema } from "@/lib/care-schema";

describe("Clinical records validation", () => {
  it("preserves doctor identity and professional information", () => {
    expect(doctorSchema.parse({ full_name: " Dr Test ", job_title: "Doctor", specialty: "Rehabilitation", license_number: "REG123", phone: "123456", qualifications: "Clinical training" })).toMatchObject({ full_name: "Dr Test", specialty: "Rehabilitation", license_number: "REG123" });
  });
  it("preserves diagnosis and treatment details", () => {
    const record = { full_name: "Test record", date_of_birth: "", gender: "", phone: "", guardian_name: "", guardian_phone: "", address: "", diagnosis: "Stroke", notes: "", symptoms: "Weakness", medical_history: "", allergies: "Penicillin", medications: "", assessment: "Reduced mobility", treatment_plan: "Physiotherapy", treatment_goals: "Independent walking", emergency_contact: "", follow_up_date: "2026-11-01", services: [], status: "active" };
    expect(patientSchema.parse(record)).toMatchObject({ diagnosis: "Stroke", symptoms: "Weakness", treatment_plan: "Physiotherapy", follow_up_date: "2026-11-01" });
    expect(patientSchema.safeParse({ ...record, status: "unknown" }).success).toBe(false);
  });
  it("accepts a 10 MB PDF and rejects larger or executable uploads", () => {
    expect(documentSchema.safeParse({ size: 10485760, type: "application/pdf" }).success).toBe(true);
    expect(documentSchema.safeParse({ size: 10485761, type: "application/pdf" }).success).toBe(false);
    expect(documentSchema.safeParse({ size: 1024, type: "application/x-msdownload" }).success).toBe(false);
  });
});