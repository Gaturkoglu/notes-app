import React, { useEffect, useState } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { NoteList } from './components/notes/NoteList';
import { NoteEditor } from './components/notes/NoteEditor';
import { FilterBar } from './components/notes/FilterBar';
import { LoginPage } from './components/auth/LoginPage';
import { useStore } from './store/useStore';
import { isFirebaseConfigured } from './config/firebase';
import { AppUser } from './types';

export default function App() {
  const { isDark, setUser, user } = useStore();
  const [authChecked, setAuthChecked] = useState(false);
  const [skipAuth, setSkipAuth] = useState(false);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setAuthChecked(true);
      return;
    }

    let unsubscribe: () => void;
    (async () => {
      const { auth } = await import('./config/firebase');
      const { onAuthStateChanged } = await import('firebase/auth');
      if (!auth) {
        setAuthChecked(true);
        return;
      }
      unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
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

    return () => unsubscribe?.();
  }, []);

  // Show loading
  if (!authChecked) {
    return (
      <div className="flex items-center justify-center h-screen bg-white dark:bg-gray-950">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Show login if Firebase is configured and user not logged in (and hasn't skipped)
  if (isFirebaseConfigured && !user && !skipAuth) {
    return <LoginPage onSkip={() => setSkipAuth(true)} />;
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Header />
      <FilterBar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar />
        <NoteList />
        <NoteEditor />
      </div>
    </div>
  );
}
