import admin from "firebase-admin";

let appInstance;

export const initFirebase = () => {
  if (appInstance) {
    return appInstance;
  }

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!projectId || !clientEmail || !privateKey) {
    console.warn("Firebase Admin not fully configured. Auth verification will fail until env vars are set.");
    return null;
  }

  appInstance = admin.initializeApp({
    credential: admin.credential.cert({
      projectId,
      clientEmail,
      privateKey
    })
  });

  return appInstance;
};

export const getFirebaseAuth = () => {
  if (!appInstance) {
    initFirebase();
  }

  return admin.auth();
};
