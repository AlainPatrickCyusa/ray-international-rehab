import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

/** Public capability: accepts an announcement ID, never an arbitrary file path. */
export const getAnnouncementFile = createServerFn({ method: "GET" })
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ data }) => {
    const { resolveAnnouncementFile } = await import("./announcement-files.server");
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_ANON_KEY"] || process.env["SUPABASE_PUBLISHABLE_KEY"];
    if (!url || !key) throw new Error("Attachment unavailable");
    const publicClient = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: { fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      } },
    });
    return resolveAnnouncementFile(data.id, {
      findPublishedFile: async (id) => {
        const result = await publicClient.from("announcements").select("file_url").eq("id", id).maybeSingle();
        if (result.error) throw new Error("Attachment unavailable");
        return result.data?.file_url ?? null;
      },
      signFile: async (path, expiresIn) => {
        // Privileged signing occurs only after the public row authorizes this exact file.
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const result = await supabaseAdmin.storage.from("announcements").createSignedUrl(path, expiresIn);
        if (result.error) return null;
        return result.data.signedUrl;
      },
    });
  });
