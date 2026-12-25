import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, firestore } from '@/config/firebase';

export async function registerAccount(name: string, email: string, password: string) {
  const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await updateProfile(credential.user, { displayName: name.trim() });
  await setDoc(doc(firestore, 'users', credential.user.uid), {
    displayName: name.trim(),
    email: email.trim().toLowerCase(),
    createdAt: new Date().toISOString()
  }, { merge: true });
  await sendEmailVerification(credential.user);
  await signOut(auth);
  return credential.user;
}

export async function loginAccount(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email.trim(), password);
}

export async function logoutAccount() {
  await signOut(auth);
}

export async function resetPassword(email: string) {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function updateDisplayName(name: string) {
  if (!auth.currentUser) throw new Error('Pengguna belum masuk.');
  await updateProfile(auth.currentUser, { displayName: name.trim() });
  await setDoc(doc(firestore, 'users', auth.currentUser.uid), {
    displayName: name.trim(),
    updatedAt: new Date().toISOString()
  }, { merge: true });
}
