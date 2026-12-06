# Ecosphere — Android (Google Play) build & submit runbook

How to turn this repo into a signed Android App Bundle (`.aab`) and get it on
Google Play. The web app is wrapped with **Capacitor** (`app.ecosphere.mobile`);
the native project lives in `android/`.

> This machine has Gradle but **no Android SDK**, so the `.aab` is built on a
> machine with Android Studio (or in CI). Everything else is already wired.

---

## 0. One-time prerequisites

- **JDK 17** (Capacitor 6 / AGP 8.2).
- **Android Studio** (bundles the SDK + build tools), or the command-line tools
  with an SDK installed; set `ANDROID_HOME`.
- A **Google Play Console** account (one-time $25).

## 1. Build the web app and sync it into Android

```sh
npm install
npm run build          # produces dist/
npx cap sync android   # copies dist/ into the native project + updates plugins
npx cap open android   # opens the project in Android Studio
```

Re-run `npm run sync:android` (added to package.json) after any web change.

## 2. ⚠️ Bump the target SDK before submitting

`android/variables.gradle` currently targets **SDK 34**. Google Play requires new
apps to target a recent API (**35 / Android 15** as of now — confirm the current
requirement in Play Console). To bump:

- Set `compileSdkVersion = 35` and `targetSdkVersion = 35` in `android/variables.gradle`.
- If the build complains about AGP/Gradle, either raise the Android Gradle Plugin
  version, or upgrade Capacitor to v7 (`@capacitor/*@7`, needs JDK 21) which
  defaults to SDK 35. Re-run `npx cap sync android` and do a test build.

## 3. App icon & splash

The `android/` project still has Capacitor's **default launcher icons**. Replace
them before release:

```sh
npm i -D @capacitor/assets
# put a 1024x1024 icon (and optional splash) in resources/, then:
npx capacitor-assets generate --android
```

(We already ship `public/icon-512.png` and `public/favicon.svg` for the web/PWA;
Android needs its own adaptive-icon set, which the tool generates.)

## 4. Signing (Play App Signing — recommended)

1. Create an **upload keystore** (keep it safe, never commit it):
   ```sh
   keytool -genkey -v -keystore upload-keystore.jks -alias upload \
     -keyalg RSA -keysize 2048 -validity 10000
   ```
2. In `android/app/build.gradle` add a `signingConfigs.release` reading the
   keystore from **`gradle.properties` / env vars** (do not hardcode secrets),
   and point `buildTypes.release.signingConfig` at it. (Or use Android Studio →
   **Build → Generate Signed App Bundle** and let it manage this.)
3. Build the bundle:
   ```sh
   cd android && ./gradlew bundleRelease
   # output: android/app/build/outputs/bundle/release/app-release.aab
   ```
4. Upload the `.aab` to Play Console. Opt into **Play App Signing** (Google holds
   the signing key; your keystore is just the upload key).

Bump `versionCode` (and `versionName`) in `android/app/build.gradle` for every
release — Play rejects a reused `versionCode`.

## 5. (Optional) Android App Links → `assetlinks.json`

Only needed if you want `https://YOUR_DOMAIN/...` links to open the app. The
template is at `public/.well-known/assetlinks.json`:

1. In Play Console → **App integrity → App signing**, copy the **SHA-256** of the
   **app signing key**.
2. Paste it into `sha256_cert_fingerprints` (replace the placeholder).
3. Deploy the web so `https://YOUR_DOMAIN/.well-known/assetlinks.json` is live.
4. Add the matching `<intent-filter android:autoVerify="true">` for your domain
   in `AndroidManifest.xml`.

The app itself does **not** need this to launch (Capacitor bundles the web assets
and runs them from `https://localhost` inside the app).

## 5a. Known gap — Google sign-in inside the app

The web Google OAuth flow (`src/lib/googleAuth.ts`) builds its redirect from
`window.location.origin`, which in the Capacitor shell is `https://localhost` —
so an external-browser OAuth round-trip can't hand the session back to the
WebView, and it falls back to the deployed website. **The app is anonymous-first
and fully usable without signing in**, so this isn't a launch blocker, but
"Continue with Google" won't complete natively. Options:

- **v1 (simplest):** hide/disable the Google button when
  `Capacitor.isNativePlatform()` is true — ship anonymous-only on Android.
- **Full fix:** use `@capacitor/browser` + an app deep-link redirect
  (e.g. `app.ecosphere.mobile://auth`), add that scheme to the manifest and to
  Supabase's redirect allowlist, and handle the returning intent to set the session.

## 6. Known gap — push notifications

The PWA's web-push (`public/sw.js`) does **not** work inside the Capacitor shell.
For native notifications, add `@capacitor/push-notifications` + Firebase (FCM),
declare `POST_NOTIFICATIONS` (already commented in the manifest), and wire a
handler. Decide: ship v1 without push, or add FCM first.

## 7. Store listing checklist

- [ ] App name: **Ecosphere**; short + full description — use the safe template in
      `docs/COMPLIANCE.md` ("anonymous, audio-first social space… 18+… not a
      crisis service"). Avoid wellness/therapy claims.
- [ ] App icon (512×512 — have it) and **feature graphic 1024×500** (need to make).
- [ ] 2–8 **phone screenshots** (the onboarding card + Presence Room shots are good).
- [ ] Category: Social (or Lifestyle). Contact email on a monitored inbox.
- [ ] **Privacy policy URL:** `https://YOUR_DOMAIN/privacy.html`.

## 8. Policy forms

- [ ] **Data safety** — fill from `docs/GOOGLE_PLAY_DATA_SAFETY.md`.
- [ ] **Data deletion URL:** `https://YOUR_DOMAIN/delete-account.html` + "in-app deletion available".
- [ ] **Content rating (IARC)** — social app w/ UGC + interaction; expect Mature 17+.
- [ ] **Target audience & content:** adults (18+); not designed for children.
- [ ] **Ads:** declare **No ads**.
- [ ] **Government/financial/health:** No.

## 9. Pre-launch checklist (do all before "Send for review")

- [ ] `YOUR_DOMAIN` swapped everywhere (privacy.html, terms.html, delete-account.html,
      COMPLIANCE.md, this file, the Data Safety doc) to your real domain.
- [ ] Support inboxes (`privacy@`, `safety@`, `hello@`) are **real and monitored**.
- [ ] Governing law set to **Oregon** in `terms.html` (done).
- [ ] `targetSdkVersion` bumped to the current Play minimum (§2).
- [ ] Launcher icons replaced (§3); signed `.aab` built (§4).
- [ ] Report + block + account deletion tested end-to-end **with Supabase configured**
      (the `VITE_SUPABASE_*` env vars) — `COMPLIANCE.md` flags this as untested.
- [ ] Internal testing track upload first; then closed → open/production.
