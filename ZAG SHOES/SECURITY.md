# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in **SOLD OUT**, please **do not** open a public GitHub issue with sensitive details.

Instead, report it privately to the repository maintainer with:
1. A clear description of the vulnerability and potential impact.
2. Steps to reproduce or a minimal proof of concept.
3. Affected file(s) and browser/environment details.

We will acknowledge reports promptly and work on a fix before public disclosure.

## Security Model Notes

- **Client-side keys:** Only the Supabase **publishable / anon** key belongs in `env.config.js` (gitignored). Never place a Supabase `service_role` key, database password, or private token in client-side files.
- **Database authorization:** Write operations on `categories`, `products`, and `storage.objects` (`shoe-images`) are restricted by Supabase Row Level Security (RLS) via `public.is_soldout_admin()` referencing `public.admin_users`.
- **File uploads:** Both client (`admin.js`, `supabase-config.js`) and server (`supabase-schema.sql`) enforce JPG/PNG/WEBP MIME allowlists and a 5 MB upload cap.
- **Credential rotation:** If any secret or credential is ever accidentally committed to Git history, rotate it immediately in the provider dashboard and purge it from Git history.
