import { applicationDefault, cert, getApps, initializeApp } from 'firebase-admin/app';
import { Firestore, getFirestore } from 'firebase-admin/firestore';
import { AppConfig } from '../config/env';

/**
 * Initializes Firebase Admin Cloud Firestore when either:
 * 1. Explicit service account credentials (FIREBASE_PROJECT_ID + FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY)
 * 2. Local Firestore Emulator (FIRESTORE_EMULATOR_HOST + FIREBASE_PROJECT_ID)
 * 3. Application Default Credentials (GOOGLE_APPLICATION_CREDENTIALS + FIREBASE_PROJECT_ID)
 */
export function createFirestoreClient(config: AppConfig): Firestore | null {
  const hasExplicitCert = Boolean(
    config.FIREBASE_PROJECT_ID &&
      config.FIREBASE_CLIENT_EMAIL &&
      config.FIREBASE_PRIVATE_KEY
  );
  const hasEmulator = Boolean(config.FIRESTORE_EMULATOR_HOST);
  const hasAdc = Boolean(process.env.GOOGLE_APPLICATION_CREDENTIALS && config.FIREBASE_PROJECT_ID);

  if (!hasExplicitCert && !hasEmulator && !hasAdc) {
    return null;
  }

  const projectId = config.FIREBASE_PROJECT_ID || 'saarthi-codepilot-dev';
  const appName = `saarthi-codepilot-${projectId}`;
  const existing = getApps().find((a) => a.name === appName);

  const firebaseApp =
    existing ??
    initializeApp(
      hasExplicitCert
        ? {
            credential: cert({
              projectId,
              clientEmail: config.FIREBASE_CLIENT_EMAIL,
              privateKey: config.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
            }),
            projectId,
          }
        : hasEmulator
          ? { projectId }
          : {
              credential: applicationDefault(),
              projectId,
            },
      appName
    );

  const db = getFirestore(firebaseApp);
  try {
    db.settings({ ignoreUndefinedProperties: true });
  } catch {
    // Firestore settings already applied for this app instance
  }
  return db;
}
