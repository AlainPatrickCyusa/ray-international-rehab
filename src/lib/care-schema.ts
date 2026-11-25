import { z } from "zod";

const optionalText = (max: number) => z.string().trim().max(max).nullable().transform((value) => value || null);
export const doctorSchema = z.object({
  full_name: z.string().trim().min(2, "Enter your full name").max(150),
  job_title: optionalText(150), specialty: optionalText(150), license_number: optionalText(100),
  phone: optionalText(40), qualifications: optionalText(2000),
});
export const patientSchema = z.object({
  full_name: z.string().trim().min(2, "Name required").max(150),
  date_of_birth: z.string().nullable().refine((v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v), "Invalid date").transform((v) => v || null),
  gender: optionalText(40), phone: optionalText(40), guardian_name: optionalText(150), guardian_phone: optionalText(40),
  address: optionalText(250), diagnosis: optionalText(2000), notes: optionalText(5000),
  symptoms: optionalText(5000), medical_history: optionalText(5000), allergies: optionalText(2000), medications: optionalText(2000),
  assessment: optionalText(5000), treatment_plan: optionalText(5000), treatment_goals: optionalText(5000), emergency_contact: optionalText(500),
  follow_up_date: z.string().nullable().refine((v) => !v || /^\d{4}-\d{2}-\d{2}$/.test(v), "Invalid follow-up date").transform((v) => v || null),
  services: z.array(z.string().max(150)).max(30), status: z.enum(["active", "on hold", "discharged"]),
});
export const documentSchema = z.object({
  size: z.number().positive().max(10 * 1024 * 1024, "Files must be 10 MB or smaller"),
  type: z.enum(["application/pdf", "image/jpeg", "image/png"], { errorMap: () => ({ message: "Choose a PDF, JPG or PNG file" }) }),
});