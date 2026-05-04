import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

// Connectivity health check
export async function testFirebaseConnection() {
  try {
    // Attempt to fetch something from a dummy path to trigger connectivity check
    await getDocFromServer(doc(db, '_health', 'check'));
    return true;
  } catch (error: any) {
    console.error("Firebase Connection Error:", error.message);
    if (error.message.includes('offline')) {
      return false;
    }
    return true; // Other errors might be permission issues, which means we ARE connected
  }
}
