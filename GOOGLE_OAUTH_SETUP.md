# GOOGLE OAUTH SETUP (Auth.js)

1. Google Cloud Console → APIs & Services → Credentials.  
2. Create **OAuth client** (Web application).  
3. Authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://<production-domain>/api/auth/callback/google`
4. Set in `.env.local` / Vercel:
   - `AUTH_GOOGLE_ID`
   - `AUTH_GOOGLE_SECRET`
   - `AUTH_SECRET` — `openssl rand -hex 32`
   - `NEXTAUTH_URL` / `SIAN_APP_URL`

## User privacy

- Google email is **never** shown on public reviews.  
- Users choose `profiles.display_name`.  
- Form submissions do **not** auto-login users.

## Admin promotion

After first login with DB connected:

```sql
UPDATE users SET role = 'super_admin' WHERE email = 'you@example.com';
```

Disable `SIAN_DEMO_MODE` in production.