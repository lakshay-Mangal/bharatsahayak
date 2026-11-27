import admin from 'firebase-admin';
import { RAJASTHAN_SCHEMES } from '../../src/app/core/data/rajasthan-schemes.ts';

const projectId = process.env.FIREBASE_PROJECT_ID || 'bharat-sahayak-171f3';

if (!admin.apps.length) {
  admin.initializeApp({ projectId });
}

const db = admin.firestore();

async function seed() {
  console.log(`Seeding ${RAJASTHAN_SCHEMES.length} Rajasthan schemes into Firestore project "${projectId}"...`);
  const batch = db.batch();
  for (const scheme of RAJASTHAN_SCHEMES) {
    const ref = db.collection('schemes').doc(scheme.id);
    batch.set(ref, scheme, { merge: true });
  }
  await batch.commit();
  console.log(`Successfully seeded ${RAJASTHAN_SCHEMES.length} schemes into /schemes.`);
}

seed().catch(err => {
  console.error('Failed to seed Firestore schemes:', err.message || err);
  process.exit(1);
});
