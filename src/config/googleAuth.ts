// Google OAuth Client IDs
// To set these up:
// 1. Go to https://console.cloud.google.com/
// 2. Create a project → APIs & Services → Credentials → Create OAuth 2.0 Client ID
// 3. For iOS: Application type = iOS, Bundle ID = com.cappapp.mobile
// 4. For Android: Application type = Android, use your SHA-1 from `eas credentials`
// 5. For Web (Expo Go dev): Application type = Web Application,
//    add https://auth.expo.io as an Authorised redirect URI
//
// Replace the empty strings below with your actual client IDs.
export const GOOGLE_AUTH = {
  webClientId: '757912689645-scvcdddv9ip9419s0rqujcpt8sto7cl5.apps.googleusercontent.com',        // Required for Expo Go / web OAuth redirect
  iosClientId: '757912689645-ni2pn8p8m3ogdqgfgre3gmb4r9m5lpti.apps.googleusercontent.com',        // Required for native iOS builds
  androidClientId: '',    // Required for native Android builds
} as const;

export const GOOGLE_CONFIGURED =
  GOOGLE_AUTH.webClientId.length > 0 ||
  GOOGLE_AUTH.iosClientId.length > 0;
