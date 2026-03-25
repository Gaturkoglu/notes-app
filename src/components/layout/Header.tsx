import React from 'react';
import {
  Menu, Search, Plus, SlidersHorizontal, Sun, Moon,
  BookOpen, X, LogOut, User
} from 'lucide-react';
import { useStore } from '../../store/useStore';

export const Header: React.FC = () => {
  const {
    isDark, toggleDark, toggleSidebar, sidebarOpen,
    searchQuery, setSearchQuery, openNewNote,
    toggleShowFilters, showFilters, user, setUser,
    filterState
  } = useStore();

  const hasActiveFilters =
    filterState.typeId || filterState.subcategoryId ||
    filterState.dateFrom || filterState.dateTo;

  const handleSignOut = async () => {
    try {
      const { auth } = await import('../../config/firebase');
      const { signOut } = await import('firebase/auth');
      if (auth) await signOut(auth);
      setUser(null);
    } catch {
      // ignore
    }
  };

  return (
    <header className="flex items-center gap-2 px-3 py-2.5 bg-white dark:bg-gray-950 border-b border-gray-200 dark:border-gray-800 flex-shrink-0">
      {/* Sidebar toggle */}
      <button
        onClick={toggleSidebar}
        className="p-2 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        title={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Logo */}
      <div className="flex items-center gap-2 mr-2">
        <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center">
          <BookOpen className="w-4 h-4 text-white" />
        </div>
        <span className="font-semibold text-gray-900 dark:text-white hidden sm:block">Notes</span>
      </div>

      {/* Search */}
      <div className="flex-1 relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search notes..."
          className="w-full pl-9 pr-8 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 border border-transparent focus:border-indigo-400 focus:bg-white dark:focus:bg-gray-900 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/30 transition"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Filters button */}
      <button
        onClick={toggleShowFilters}
        className={`relative p-2 rounded-lg transition-colors ${
          showFilters || hasActiveFilters
            ? 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400'
            : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800'
        }`}
        title="Filters & Sort"
      >
        <SlidersHorizontal className="w-4 h-4" />
        {hasActiveFilters && (
          <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-indigo-600" />
        )}
      </button>

      {/* New note */}
      <button
        onClick={openNewNote}
        className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-2 rounded-lg text-sm font-medium transition-colors"
      >
        <Plus className="w-4 h-4" />
        <span className="hidden sm:block">New</span>
      </button>

      {/* Dark mode */}
      <button
        onClick={toggleDark}
        className="p-2 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        title={isDark ? 'Light mode' : 'Dark mode'}
      >
        {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>

      {/* User menu */}
      {user ? (
        <div className="flex items-center gap-2">
          {user.photoURL ? (
            <img src={user.photoURL} alt="avatar" className="w-8 h-8 rounded-full" />
          ) : (
            <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center">
              <User className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            </div>
          )}
          <button
            onClick={handleSignOut}
            className="p-2 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      ) : null}
    </header>
  );
};
