# Self-hosting guide

1. Export the code (GitHub sync in Lovable) and install: `bun install`.
2. Create `.env` with `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` for your own backend project.
3. Apply the database: run `database/schema.sql` once in your Supabase SQL editor (creates all tables, roles, security rules, and the private patient-documents bucket).
4. Build: `bun run build`. Deploy the output to Cloudflare Workers (`wrangler deploy`) or any host supporting TanStack Start.
5. Configure auth redirect URLs for your domain (`/auth`, `/reset-password`, `/portal`).
6. Email alerts use Lovable's email service; when self-hosting, replace it with your own provider.
7. Grant the first admin: `insert into user_roles (user_id, role) values ('<your user id>', 'admin');`
