import type { CapacitorConfig } from '@capacitor/cli'

// Ecosphere Android shell (Capacitor). The web build in dist/ is bundled into
// the app and served from a secure https://localhost origin inside the WebView
// — a secure context, so getUserMedia (mic recording), Web Audio, service
// worker and IndexedDB all work exactly as on the web. Supabase/fonts are
// reached over normal HTTPS. No server.url: the app ships self-contained and
// offline-capable rather than loading the live site.
const config: CapacitorConfig = {
  appId: 'app.ecosphere.mobile',
  appName: 'Ecosphere',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: false,
  },
}

export default config
