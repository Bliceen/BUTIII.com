# Email every quote to your inbox (Resend, for butiii.com)

About 20 minutes, most of it waiting for DNS. You need: access to the place where butiii.com's DNS
is managed (your registrar, or Vercel if the domain uses Vercel's nameservers) and the Vercel project.

**Never paste the API key into a chat, an email or this repository.** It goes in one place only:
Vercel → Settings → Environment Variables.

## What you get

For every quote request, an email arrives at butiii.sharadagro@gmail.com (or the addresses you choose):

- **From:** `BUTIII <leads@butiii.com>`
- **Subject:** `[BUTIII] Quote BQ-261219-K7QD · A+ · 100 g · HK · Harbour Herbs Ltd`
- **Body:** a table of everything the buyer entered (plain-text copy included for any mail app)
- **Reply:** goes straight to the buyer's address
- If the buyer asked for WhatsApp: a one-tap "Reply on WhatsApp" link to their number

Launch sign-ups arrive the same way, titled `[BUTIII] Launch sign-up (de)`.

## 1. Create the Resend account

1. Go to resend.com and sign up (the free plan covers 3,000 emails a month and 100 a day, far above
   what a quote form produces).
2. Use an address you will keep, for example butiii.sharadagro@gmail.com.

## 2. Verify butiii.com (the DNS step)

Until the domain is verified, Resend only delivers to the account owner's own address, from
`onboarding@resend.dev`, so this step is what makes it real.

1. Resend → **Domains → Add domain**. Enter `butiii.com`. Region: any (Tokyo is the closest
   to Nepal; it does not affect who can receive the email).
2. Resend shows a list of DNS records. Typically:

   | Type | Name (host) | Value | Purpose |
   |------|-------------|-------|---------|
   | TXT | `resend._domainkey` | `p=MIGfMA0G…` (long) | DKIM: proves the email really comes from butiii.com |
   | MX | `send` | `feedback-smtp.<region>.amazonses.com`, priority 10 | Bounce handling |
   | TXT | `send` | `v=spf1 include:amazonses.com ~all` | SPF for the sending subdomain |

   **Copy the exact values from your Resend screen**, not from this table: the DKIM key is unique to you
   and the MX host depends on the region.
3. Add each record where butiii.com's DNS lives:
   - **Vercel DNS (your setup, once the nameservers point to Vercel):** Vercel → your team →
     **Domains → butiii.com → DNS Records → Add**.
     For "Name" enter only the part before butiii.com (`resend._domainkey`, `send`).
   - **Other registrars** (Namecheap, GoDaddy, Cloudflare, a Nepali .com reseller): the same, under
     "DNS", "Advanced DNS" or "Zone editor". Some want `send.butiii.com`, most only `send`.
     On Cloudflare, set these records to **DNS only** (grey cloud).
4. Add one more record yourself (Resend recommends it; Gmail and Yahoo expect it):

   | Type | Name | Value |
   |------|------|-------|
   | TXT | `_dmarc` | `v=DMARC1; p=none; rua=mailto:butiii.sharadagro@gmail.com` |

   `p=none` only asks for reports; nothing is blocked. If a `_dmarc` record already exists, keep the
   existing one.
5. Back in Resend, click **Verify DNS records**. It usually turns **Verified** within minutes; it can
   take up to 48 hours. Your existing email (Gmail) is not affected: these records live on the `send`
   subdomain and the DKIM name, not on butiii.com's own MX.

## 3. Create the API key

1. Resend → **API Keys → Create API key**.
2. Name: `butiii.com website`. Permission: **Sending access**. Domain: **butiii.com**.
3. Copy the key (starts with `re_`). It is shown once. Go straight to step 4 with it.

## 4. Put it in Vercel

Vercel → the BUTIII project → **Settings → Environment Variables → Add**. Tick **Production**
(and **Preview** only if you also want test emails from preview links):

| Name | Value | Required |
|------|-------|----------|
| `RESEND_API_KEY` | the `re_…` key | yes |
| `LEADS_EMAIL_FROM` | `BUTIII <leads@butiii.com>` | yes (otherwise the free test sender is used, which cannot reach your Gmail) |
| `LEADS_EMAIL_TO` | `butiii.sharadagro@gmail.com` | optional; this is already the default. Several addresses: separate with commas |

Mark `RESEND_API_KEY` as **Sensitive** if Vercel offers it. Then **Deployments → latest → ⋯ → Redeploy**:
variables only reach new deployments.

## 5. Test

1. Open https://www.butiii.com/en#quote, fill the form with your own details (company "TEST"), send.
2. The page shows a reference like `BQ-261219-K7QD`. Within a minute the email arrives.
3. Press **Reply** in Gmail: the "To" must be the address you typed in the form.
4. Check it is not in Spam. If it is: mark "Not spam" once, and confirm the domain shows
   **Verified** in Resend (DKIM is what keeps it out of spam).
5. Optional, no JavaScript: in Chrome, DevTools → ⋮ → Run command → "Disable JavaScript", reload, send
   the form again. It must still arrive.

## If it does not arrive

- **Vercel → project → Logs**, filter `[leads]`. You will see one of:
  - `resend refused 403 …The butiii.com domain is not verified…`: finish step 2.
  - `resend refused 401 / 400 …API key is invalid…`: the key was mistyped or deleted; create a new one (step 3).
  - `resend refused 422 …from…`: `LEADS_EMAIL_FROM` is not at the verified domain.
  - `resend unreachable TimeoutError`: Resend was slow; the buyer saw the "send it by email or
    WhatsApp instead" fallback, so the request was not lost.
- The logs never contain the key or the buyer's details.
- **Resend → Emails** lists every send with its delivery status (delivered, bounced, complained).

## Using the Google Sheet as well

Both can run together (see [LEADS-SETUP.md](LEADS-SETUP.md), Option A). Recommended: the sheet keeps
the history, the email gets your attention. If either one succeeds, the buyer is told their request
was received.
