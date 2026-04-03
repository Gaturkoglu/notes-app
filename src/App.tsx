import React, { useEffect, useRef } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { NoteList } from './components/notes/NoteList';
import { NoteEditor } from './components/notes/NoteEditor';
import { FilterBar } from './components/notes/FilterBar';
import { LoginPage } from './components/auth/LoginPage';
import { useStore } from './store/useStore';
import { isFirebaseConfigured } from './config/firebase';
import { subscribeToNotes, loadTypes, upsertNote } from './services/firebaseSync';
import { AppUser } from './types';

export default function App() {
  const { isDark, setUser, user, setNotes, setTypes, editorOpen, skipAuth, setSkipAuth } = useStore();
  const [authChecked, setAuthChecked] = React.useState(false);
  const unsubscribeRef = useRef<(() => void) | null>(null);

  // Apply dark mode on first load
  useEffect(() => {
    if (isDark) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, []);

  // Firebase auth listener
  useEffect(() => {
    if (!isFirebaseConfigured) {
      setAuthChecked(true);
      return;
    }

    let unsubAuth: () => void;
    (async () => {
      const { auth } = await import('./config/firebase');
      const { onAuthStateChanged } = await import('firebase/auth');
      if (!auth) { setAuthChecked(true); return; }

      unsubAuth = onAuthStateChanged(auth, (firebaseUser) => {
        if (firebaseUser) {
          const appUser: AppUser = {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            photoURL: firebaseUser.photoURL,
          };
          setUser(appUser);
        } else {
          setUser(null);
        }
        setAuthChecked(true);
      });
    })();

    return () => unsubAuth?.();
  }, []);

  // Firestore real-time sync — starts when user logs in, stops on logout
  useEffect(() => {
    // Stop previous listener
    if (unsubscribeRef.current) {
      unsubscribeRef.current();
      unsubscribeRef.current = null;
    }

    if (!user) return;

    // Load categories from Firestore (one-time)
    loadTypes(user.uid).then((types) => {
      if (types && types.length > 0) setTypes(types);
    }).catch(console.error);

    // Subscribe to notes in real time
    const unsub = subscribeToNotes(user.uid, (firestoreNotes) => {
      const firestoreIds = new Set(firestoreNotes.map((n) => n.id));
      const localNotes = useStore.getState().notes;
      // Notes that exist locally but not yet in Firestore (unsynced writes)
      const unsynced = localNotes.filter((n) => !firestoreIds.has(n.id));
      if (unsynced.length > 0) {
        // Re-attempt to sync missing notes to Firestore
        unsynced.forEach((n) => upsertNote(user!.uid, n).catch(console.error));
      }
      // Merge: Firestore notes + any locally-held unsynced notes
      setNotes([...firestoreNotes, ...unsynced]);
    });

    unsubscribeRef.current = unsub;
    return () => unsub();
  }, [user?.uid]);

  if (!authChecked) {
    return (
      <div className="flex items-center justify-center h-screen bg-white dark:bg-gray-950">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (isFirebaseConfigured && !user && !skipAuth) {
    return <LoginPage onSkip={() => setSkipAuth(true)} />;
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Header />
      <FilterBar />
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar: hidden on mobile when editor is open */}
        <div className={editorOpen ? 'hidden lg:flex' : 'flex'}>
          <Sidebar />
        </div>
        <NoteList />
        <NoteEditor />
      </div>
    </div>
  );
}
