import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where
} from 'firebase/firestore';
import { firestore } from '@/config/firebase';
import type { WorkSession } from '@/types';

const sessions = collection(firestore, 'work_sessions');

export async function upsertCloudSession(session: WorkSession) {
  await setDoc(doc(firestore, 'work_sessions', session.id), {
    ...session,
    syncStatus: 'synced'
  }, { merge: true });
}

export async function updateCloudQuantity(id: string, userId: string, quantity: number, unitsPerHour: number) {
  await updateDoc(doc(firestore, 'work_sessions', id), {
    userId,
    quantity,
    unitsPerHour,
    updatedAt: new Date().toISOString()
  });
}

export async function deleteCloudSession(id: string) {
  await deleteDoc(doc(firestore, 'work_sessions', id));
}

export async function fetchCloudSessionsSince(sinceIso?: string): Promise<WorkSession[]> {
  const q = sinceIso
    ? query(sessions, where('startedAt', '>=', sinceIso), orderBy('startedAt', 'desc'))
    : query(sessions, orderBy('startedAt', 'desc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) => ({
    ...(item.data() as WorkSession),
    id: item.id,
    syncStatus: 'synced'
  }));
}
