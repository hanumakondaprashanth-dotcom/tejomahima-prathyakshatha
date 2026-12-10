import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'org.tejomahima.church',
  appName: 'TMP Church',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
