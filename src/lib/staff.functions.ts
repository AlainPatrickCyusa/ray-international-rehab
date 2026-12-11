import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const doctorAccountSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email").max(200),
  full_name: z.string().trim().min(2, "Enter the doctor's name").max(150),
  job_title: z.string().trim().max(150).optional().default(""),
  role: z.enum(["staff", "admin"]).default("staff"),
});

function tempPassword() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return "RAY-" + Array.from(bytes, (b) => chars[b % chars.length]).join("");
}

/** Admin issues login credentials to a doctor. Returns the temporary password once. */
export const createDoctorAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(doctorAccountSchema)
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdmin) throw new Error("Only administrators can create doctor accounts");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const password = tempPassword();
    const created = await supabaseAdmin.auth.admin.createUser({
      email: data.email, password, email_confirm: true, user_metadata: { full_name: data.full_name },
    });
    if (created.error || !created.data.user) throw new Error(created.error?.message ?? "Could not create account");
    const id = created.data.user.id;
    await supabaseAdmin.from("profiles").upsert({ id, email: data.email, full_name: data.full_name, job_title: data.job_title || null });
    const role = await supabaseAdmin.from("user_roles").upsert({ user_id: id, role: data.role }, { onConflict: "user_id,role" });
    if (role.error) throw new Error(role.error.message);
    return { email: data.email, password };
  });

/** Admin resets a doctor's password and gets a new temporary one. */
export const resetDoctorPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ userId: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdmin) throw new Error("Only administrators can reset passwords");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const password = tempPassword();
    const res = await supabaseAdmin.auth.admin.updateUserById(data.userId, { password });
    if (res.error) throw new Error(res.error.message);
    return { password };
  });

/** Admin removes a doctor: login access is revoked and the account is deleted. */
export const deleteDoctorAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ userId: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdmin) throw new Error("Only administrators can delete doctors");
    if (data.userId === context.userId) throw new Error("You cannot delete your own account");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // 1. Remove roles first so access stops immediately.
    await supabaseAdmin.from("user_roles").delete().eq("user_id", data.userId);
    // 2. Delete the login. If records still depend on it, block the login instead.
    let deactivated = false;
    const del = await supabaseAdmin.auth.admin.deleteUser(data.userId);
    if (del.error) {
      const ban = await supabaseAdmin.auth.admin.updateUserById(data.userId, { ban_duration: "876000h" });
      if (ban.error) throw new Error(del.error.message);
      deactivated = true;
    }
    // 3. Remove the staff profile so the doctor disappears from the list.
    await supabaseAdmin.from("profiles").delete().eq("id", data.userId);
    return { deactivated };
  });
