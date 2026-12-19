# Where sign-ups and quote requests go

The website never stores emails itself. Each submission is **sent on** to a destination you choose.
You tell the site where to send them through **environment variables** in Vercel: private settings that
only the server can read. Until one is set, the live form politely says "sign-ups open shortly"
and never shows a false "thank you".

There are two options. You can use one or both; with both, every lead goes to both.

| | Option A: Google Sheet (recommended) | Option B: email via Resend |
|---|---|---|
| Cost | Free | Free up to 3,000 emails a month |
| You get | A row per lead in a sheet you can share and filter, plus an optional email to you | An email per lead in your inbox |
| Setup | About 10 minutes, no domain needed | About 15 minutes, plus DNS records for your domain |

---

## Option A: Google Sheet (and an email to you)

1. **Create the sheet.** Open Google Sheets and make a blank sheet named **BUTIII leads**.
2. **Add the script.** In the sheet: **Extensions → Apps Script**. Delete what is there, paste the whole
   of [`leads-sheet.gs`](leads-sheet.gs) and click **Save**.
3. **Choose a secret.** Make up a long random password (for example 30 letters and numbers) and keep it
   for step 6. In Apps Script: **Project Settings** (gear) → **Script properties** → **Add script property**:
   - `SECRET`: your random password.
   - `NOTIFY_TO` (optional): your email address, to get an email for every lead as well.
4. **Publish it.** Click **Deploy → New deployment**. Under "Select type" (gear) choose **Web app**, then set:
   - Description: `BUTIII leads`
   - Execute as: **Me**
   - Who has access: **Anyone** (the website posts to it; the secret keeps strangers out)

   Click **Deploy**. Google asks you to authorise: choose your account → **Advanced** →
   **Go to … (unsafe)** → **Allow**. That warning appears because the script is yours and not
   reviewed by Google. Copy the **Web app URL** (`https://script.google.com/macros/s/…/exec`).
5. **Open Vercel.** Go to vercel.com → your project → **Settings → Environment Variables**.
6. **Add two variables.** Tick **Production** and **Preview** for both:
   - `LEADS_WEBHOOK_URL` = the Web app URL from step 4
   - `LEADS_WEBHOOK_SECRET` = the same password as `SECRET` in step 3
7. **Redeploy.** Go to **Deployments**, open the latest one → **⋯ → Redeploy**. New variables only apply to new deployments.
8. **Test.** On the site, enter your own email in "Notify me". A row appears in the **Sign-ups** tab within
   seconds, and an email arrives if you set `NOTIFY_TO`. Quote requests fill a **Quotes** tab: reference
   (BQ-…), grade, quantity, destination, Incoterm, contact and preferred reply channel.

To change the script later: **Deploy → Manage deployments → Edit (pencil) → Version: New version → Deploy**.
The URL stays the same.

## Option B: an email per lead (Resend)

1. Sign up at resend.com.
2. **Domains → Add domain → `butiii.com`.** Resend shows 3–4 DNS records. Add them where your domain's
   DNS is managed (your registrar, or Vercel if the domain uses Vercel DNS). Wait for **Verified**.
3. **API Keys → Create API key** (permission: Sending access). Copy it; it is shown only once.
4. In Vercel → **Settings → Environment Variables**, add (tick Production and Preview):
   - `RESEND_API_KEY` = the key
   - `LEADS_EMAIL_TO` (optional) = where leads should arrive. Without it they go to the company inbox,
     butiii.sharadagro@gmail.com (set in `src/content/company.ts`). Several addresses: separate with commas.
   - `LEADS_EMAIL_FROM` = `BUTIII <leads@butiii.com>` (any address at the verified domain)
5. Redeploy (as in Option A, step 7) and test.

Each email's **Reply** goes straight to the buyer's address. Quote emails are titled like
`[BUTIII] Quote BQ-261219-K7QD · A+ · 100 g · HK · Harbour Herbs Ltd`, and when the buyer asked for an
answer on WhatsApp the email ends with a one-tap `wa.me` link to their number.

The full walkthrough for butiii.com (DNS records, sender address, test, troubleshooting) is in
[RESEND-SETUP.md](RESEND-SETUP.md).

## Good to know
- These variables are secrets on Vercel's servers; they never reach visitors' browsers or this repository.
- Buyers in mainland China are not affected by Google being blocked there: the forwarding happens
  between Vercel and Google, not in the buyer's browser.
- Collecting emails needs a privacy notice. It comes with the footer pages (Phase 10).
- **Until a target is set, no quote is lost:** the live form says the online inbox opens shortly and hands
  the buyer the same request, already written, to send by email, WhatsApp or WeChat.
