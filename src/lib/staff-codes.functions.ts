import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const CODE_MINUTES = 30;
const MAX_ATTEMPTS = 5;

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Admin creates a one-time 6-digit code for a staff email. Code is shown once and stored hashed. */
export const issueStaffCode = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ email: z.string().trim().toLowerCase().email().max(200) }))
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdmin) throw new Error("Only administrators can create verification codes");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const n = crypto.getRandomValues(new Uint32Array(1))[0]! % 1000000;
    const code = n.toString().padStart(6, "0");
    const expires_at = new Date(Date.now() + CODE_MINUTES * 60_000).toISOString();
    await supabaseAdmin.from("staff_codes").delete().eq("email", data.email).is("used_at", null);
    const res = await supabaseAdmin.from("staff_codes").insert({
      email: data.email, code_hash: await sha256(`${data.email}:${code}`), expires_at, created_by: context.userId,
    });
    if (res.error) throw new Error(res.error.message);
    return { email: data.email, code, expires_at };
  });

/** Staff signs in with email + admin-issued code. Creates the account if needed and grants staff access. */
export const redeemStaffCode = createServerFn({ method: "POST" })
  .inputValidator(z.object({
    email: z.string().trim().toLowerCase().email().max(200),
    code: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code"),
  }))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const fail = "Invalid or expired code";
    const { data: row } = await supabaseAdmin.from("staff_codes").select("*")
      .eq("email", data.email).is("used_at", null).order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (!row || new Date(row.expires_at) < new Date() || row.attempts >= MAX_ATTEMPTS) throw new Error(fail);
    if (row.code_hash !== await sha256(`${data.email}:${data.code}`)) {
      await supabaseAdmin.from("staff_codes").update({ attempts: row.attempts + 1 }).eq("id", row.id);
      throw new Error(fail);
    }
    await supabaseAdmin.from("staff_codes").update({ used_at: new Date().toISOString() }).eq("id", row.id);

    // Find or create the staff account.
    const { data: prof } = await supabaseAdmin.from("profiles").select("id").eq("email", data.email).maybeSingle();
    let userId = prof?.id;
    if (!userId) {
      const created = await supabaseAdmin.auth.admin.createUser({ email: data.email, email_confirm: true });
      if (created.error || !created.data.user) throw new Error(created.error?.message ?? "Could not create account");
      userId = created.data.user.id;
    }
    await supabaseAdmin.from("user_roles").upsert({ user_id: userId, role: "staff" }, { onConflict: "user_id,role" });

    const link = await supabaseAdmin.auth.admin.generateLink({ type: "magiclink", email: data.email });
    if (link.error) throw new Error(link.error.message);
    return { token_hash: link.data.properties.hashed_token };
  });
