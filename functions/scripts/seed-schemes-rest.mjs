import { RAJASTHAN_SCHEMES } from '../../src/app/core/data/rajasthan-schemes.ts';

const projectId = process.env.FIREBASE_PROJECT_ID || 'bharat-sahayak-171f3';
const baseUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/schemes`;

function toFirestoreValue(val) {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === 'string') return { stringValue: val };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') {
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  if (Array.isArray(val)) {
    return { arrayValue: { values: val.map(toFirestoreValue) } };
  }
  if (typeof val === 'object') {
    const fields = {};
    for (const [k, v] of Object.entries(val)) {
      if (v !== undefined) fields[k] = toFirestoreValue(v);
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

async function seedViaRest() {
  let succeeded = 0;
  for (const scheme of RAJASTHAN_SCHEMES) {
    const fields = {};
    for (const [k, v] of Object.entries(scheme)) {
      if (v !== undefined) fields[k] = toFirestoreValue(v);
    }
    const res = await fetch(`${baseUrl}/${encodeURIComponent(scheme.id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields }),
    });
    if (!res.ok) {
      const errText = await res.text();
      console.error(`Write blocked on ${scheme.id} (HTTP ${res.status}): ${errText.slice(0, 300)}`);
      process.exit(2);
    }
    succeeded++;
  }
  console.log(`Seeded ${succeeded}/${RAJASTHAN_SCHEMES.length} schemes into Firestore project ${projectId}.`);
}

seedViaRest().catch(err => {
  console.error('REST seed error:', err);
  process.exit(1);
});
