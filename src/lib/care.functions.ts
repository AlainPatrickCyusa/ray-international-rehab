import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { doctorSchema, patientSchema } from "./care-schema";

export const saveDoctor = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(doctorSchema)
  .handler(async ({ data, context }) => {
    const result = await context.supabase.from("profiles").update(data).eq("id", context.userId).select("id").single();
    if (result.error) throw new Error(result.error.message);
    return result.data;
  });

export const savePatient = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid().nullable(), patient: patientSchema }))
  .handler(async ({ data, context }) => {
    const { data: team, error } = await context.supabase.rpc("is_team", { _user_id: context.userId });
    if (error || !team) throw new Error("Staff approval is required to save patient records");
    const result = data.id
      ? await context.supabase.from("patients").update(data.patient).eq("id", data.id).select("*").single()
      : await context.supabase.from("patients").insert({ ...data.patient, created_by: context.userId }).select("*").single();
    if (result.error) throw new Error(result.error.message);
    return result.data;
  });