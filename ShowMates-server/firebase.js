import admin from 'firebase-admin';

admin.initializeApp({
  credential: admin.credential.cert('./firebase_private_key.json'),
  storageBucket: 'REPLACE_WITH_BUCKET'
});

const db = admin.firestore();
const bucket = admin.storage().bucket();

export { admin, db, bucket };
