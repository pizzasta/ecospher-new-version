# Google Play — Data Safety form answers

Fill the Play Console **Data safety** section with the answers below. They mirror
the product's actual behavior (see `privacy.html` and `docs/COMPLIANCE.md`) and
match what Apple App Privacy would use too. If you add a feature that changes any
of this, update the policy text first, then this form.

> Replace `YOUR_DOMAIN` everywhere with your production domain, and make sure the
> three URLs below resolve before submitting.

## Required URLs

- **Privacy policy:** `https://YOUR_DOMAIN/privacy.html`
- **Account/data deletion:** `https://YOUR_DOMAIN/delete-account.html`
  (Play's "Data deletion" → provide the web URL **and** mark that in-app deletion exists.)

## Section 1 — Data collection & security

| Question | Answer |
|---|---|
| Does your app collect or share any of the required user data types? | **Yes** (audio + app content + an anonymous ID; optional email on Google sign-in) |
| Is all user data encrypted in transit? | **Yes** (HTTPS/TLS; backend over TLS, audio via signed links) |
| Do you provide a way for users to request data deletion? | **Yes** — in-app (Settings → Erase Cloud Data / Clear Local Data) **and** the deletion URL above |
| Is your app's data-collection independently validated against a security standard? | No (leave unchecked unless you complete one) |

## Section 2 — Data types

Mark **collected = Yes** only for the rows below; everything else = No.

| Data type | Collected | Shared | Processed ephemerally | Required or optional | Purpose |
|---|---|---|---|---|---|
| **Voice or sound recordings** | Yes | No | No | Optional (user-initiated) | App functionality |
| **Other user-generated content** (signals, reactions, traces) | Yes | No | No | Optional | App functionality |
| **User IDs** (anonymous account id) | Yes | No | No | Required | App functionality; Account management |
| **Email address** (only if Google sign-in) | Yes | No | No | Optional | Account management / authentication |

**Not collected** (explicitly answer No): name, physical address, phone number,
precise or approximate **location**, contacts, calendar, photos/videos, files,
health/fitness, financial info, web-browsing history, installed apps, device or
other identifiers for advertising, and **app activity/analytics for tracking**.

## Section 3 — Key declarations

- **Data sold or "shared" (as Play defines sharing):** **No.**
- **Data used for tracking across apps/companies:** **No.** No ads SDK, no analytics SDK.
- **Third-party SDKs that collect data:** **None for ads/analytics.** (Supabase is
  your own backend, not a third party collecting for its own purposes.)
- **Data collected from children:** **No** — the app is 18+ with an age gate; see
  the CSAE stance in Terms §7 and `COMPLIANCE.md`.

## Section 4 — Microphone / permissions rationale (for review notes)

- `RECORD_AUDIO` is used **only** when the user taps record (or starts
  calibration). Nothing is captured in the background. Voice is treated as
  **content, not biometric** — no voiceprints, no voice identification.
- Shared voice is transcribed solely to screen it for safety before playback;
  the transcript is for moderation, not profiling.

## Content rating (IARC questionnaire — separate from Data Safety)

- Declare it's a **social / communication app with user-generated content and
  user interaction**, with **user-to-user content** and **in-app reporting + blocking**.
- Given mature late-night themes and unmoderated-until-screened user voice,
  expect a **Mature 17+** (or your region's equivalent) rating. Answer honestly.

## UGC / safety (Play's social policy checklist — all present in product)

- In-app **report** on every public signal (`FeedScreen` → ⚑ report).
- In-app **block** a voice (`FeedScreen` → ⊘ block; server-side RLS hides them).
- **Automated moderation** (text + transcribed voice) before public playback.
- Published **CSAE stance** with a reporting path (Terms §7).
