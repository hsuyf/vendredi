// Firebase Console > Project settings > Your apps > Web app configuration.
// Replace every placeholder with the Web app values for your Firebase project.
export const firebaseConfig = {
  apiKey: "AIzaSyC3mX62oRoR1uqRoqp_hMEDAc3RuWMJbjg",
  authDomain: "vendredi-a5957.firebaseapp.com",
  projectId: "vendredi-a5957",
  storageBucket: "vendredi-a5957.firebasestorage.app",
  messagingSenderId: "1017859524602",
  appId: "1:1017859524602:web:334c7a148614ef67218643",
};

export const hasFirebaseConfig = Object.values(firebaseConfig)
  .every(value => value && !value.startsWith("YOUR_"));

// Create a reCAPTCHA Enterprise web key, register it in Firebase App Check,
// then place its site key here. Never put an App Check debug token here.
export const firebaseAppCheckSiteKey = "YOUR_RECAPTCHA_ENTERPRISE_SITE_KEY";
