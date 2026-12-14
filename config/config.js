/**
 * NihongoZen · public web configuration (config/config.js)
 *
 * Firebase web config is public by design. It identifies the project; it does not
 * grant access. Access is controlled by Firebase Authentication and Firestore
 * Security Rules.
 *
 * Do NOT add API keys for other services here, and do not put secret keys in any
 * file in this repository.
 */
window.NZ_CONFIG = {
  firebase: {
    apiKey:            "AIzaSyCP2Uwo1lx996q0l3nkC7RhAesVuIHEXiA",
    authDomain:        "nihongo-zen-cd97d.firebaseapp.com",
    projectId:         "nihongo-zen-cd97d",
    storageBucket:     "nihongo-zen-cd97d.firebasestorage.app",
    messagingSenderId: "513320956483",
    appId:             "1:513320956483:web:a1069825e0df3587f65af6",
    measurementId:     "G-1WTJ5ML3R2"
  },
  app: {
    name:        "NihongoZen",
    version:     "4.0",
    environment: "production"
  }
};

window.FIREBASE_CONFIG = window.NZ_CONFIG.firebase;
