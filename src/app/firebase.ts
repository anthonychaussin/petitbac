import { initializeApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check';
import { getDatabase } from 'firebase/database';
import { getFirestore } from 'firebase/firestore';
import { environment } from '../environments/environment';

export const firebaseApp = initializeApp(environment.firebase);
export const db = getDatabase(firebaseApp);
export const firestore = getFirestore(firebaseApp);

if (typeof window !== 'undefined' && environment.catpcha) {
  initializeAppCheck(firebaseApp, {
    provider: new ReCaptchaEnterpriseProvider(environment.catpcha),
    isTokenAutoRefreshEnabled: true,
  });
}
