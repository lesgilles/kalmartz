import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

const app = initializeApp({
  projectId: "kalmartz"
});
const db = getFirestore();
db.listCollections().then(cols => {
  console.log("Collections:", cols.map(c => c.id));
}).catch(console.error);
