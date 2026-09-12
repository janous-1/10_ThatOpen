// Import the functions you need from the SDKs you need
import * as Firestore from "firebase/firestore"
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBmkECnwJ2u9cJeqKzu6RlklfsRB-znrkk",
  authDomain: "bim-project-module3.firebaseapp.com",
  projectId: "bim-project-module3",
  storageBucket: "bim-project-module3.firebasestorage.app",
  messagingSenderId: "332915460494",
  appId: "1:332915460494:web:caf07d24592380ca763cdf"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const firestoreDB = Firestore.getFirestore(app);

export function getCollection<T>(path: string) {
  return Firestore.collection(firestoreDB, path) as Firestore.CollectionReference<T>
}

export async function deleteDocument(path: string, id: string) {
  const doc = Firestore.doc(firestoreDB, `${path}/${id}`)
  await Firestore.deleteDoc(doc)
}

export async function updateDocument<T extends Record<string, any>>(path: string, id: string, data: T) {
  const doc = Firestore.doc(firestoreDB, `${path}/${id}`)
  await Firestore.updateDoc(doc, data)
}
