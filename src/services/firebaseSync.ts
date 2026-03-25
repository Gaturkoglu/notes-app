import {
  collection, doc, setDoc, deleteDoc,
  onSnapshot, getDoc, Unsubscribe,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { Note, NoteType } from '../types';

// ── Notes ────────────────────────────────────────────────────────────────────

export function subscribeToNotes(
  userId: string,
  onChange: (notes: Note[]) => void,
): Unsubscribe {
  if (!db) return () => {};
  const ref = collection(db, 'users', userId, 'notes');
  return onSnapshot(ref, (snap) => {
    const notes: Note[] = [];
    snap.forEach((d) => notes.push(d.data() as Note));
    onChange(notes);
  });
}

export async function upsertNote(userId: string, note: Note): Promise<void> {
  if (!db) return;
  await setDoc(doc(db, 'users', userId, 'notes', note.id), note);
}

export async function removeNote(userId: string, noteId: string): Promise<void> {
  if (!db) return;
  await deleteDoc(doc(db, 'users', userId, 'notes', noteId));
}

// ── Categories ───────────────────────────────────────────────────────────────

export async function saveTypes(userId: string, types: NoteType[]): Promise<void> {
  if (!db) return;
  await setDoc(doc(db, 'users', userId, 'settings', 'categories'), { types });
}

export async function loadTypes(userId: string): Promise<NoteType[] | null> {
  if (!db) return null;
  const snap = await getDoc(doc(db, 'users', userId, 'settings', 'categories'));
  if (snap.exists()) return (snap.data().types as NoteType[]) ?? null;
  return null;
}
