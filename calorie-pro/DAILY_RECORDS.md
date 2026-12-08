# Email sign-in and daily records

1. Create a Supabase project and run [daily-records.sql](supabase/daily-records.sql) in its SQL Editor.
2. Enable email authentication. Set the Site URL and redirect allowlist to `https://calorie-tracker-six-gold.vercel.app/`. Keep the magic-link email template and configure SMTP for public delivery.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in the Vercel production environment and redeploy. Use the publishable key, never a service-role key.
4. Open Daily records, request the email sign-in link, and open it. Enter meals and activity, select a date, and use **Save or replace day**. After signing back in, select the date and use **Load day** to recover the record.

An email link proves control of the address. Database policies allow users to read and write only their own records. Save is explicit. Guest tracking remains available.
