// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { loadEnv, type ConfigEnv } from "vite";

export default function config(env: ConfigEnv) {
  const publicEnv = loadEnv(env.mode, process.cwd(), "VITE_SUPABASE_");
  const supabaseUrl = process.env.SUPABASE_URL;
  const publishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
  const publicSupabaseDefaults =
    !publicEnv.VITE_SUPABASE_URL &&
    !publicEnv.VITE_SUPABASE_PUBLISHABLE_KEY &&
    supabaseUrl &&
    publishableKey?.startsWith("sb_publishable_")
      ? {
          "import.meta.env.VITE_SUPABASE_URL": JSON.stringify(supabaseUrl),
          "import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY": JSON.stringify(publishableKey),
        }
      : {};

  return defineConfig({
    tanstackStart: { server: { entry: "server" } },
    vite: { define: publicSupabaseDefaults },
  })(env);
}
