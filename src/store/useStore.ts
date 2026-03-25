import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Note, NoteType, FilterState, AppUser } from '../types';
import { DEFAULT_TYPES } from '../config/categories';

interface StoreState {
  user: AppUser | null;
  setUser: (user: AppUser | null) => void;
  isDark: boolean;
  toggleDark: () => void;
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  types: NoteType[];
  selectedTypeId: string | null;
  setSelectedTypeId: (id: string | null) => void;
  addType: (type: NoteType) => void;
  updateType: (type: NoteType) => void;
  deleteType: (id: string) => void;
  notes: Note[];
  selectedNoteId: string | null;
  setSelectedNoteId: (id: string | null) => void;
  editorOpen: boolean;
  openNewNote: () => void;
  closeEditor: () => void;
  addNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  showFilters: boolean;
  toggleShowFilters: () => void;
  filterState: FilterState;
  setFilterState: (f: Partial<FilterState>) => void;
  clearFilters: () => void;
  getFilteredNotes: () => Note[];
}

const DEFAULT_FILTER: FilterState = {
  typeId: undefined,
  subcategoryId: undefined,
  dateFrom: undefined,
  dateTo: undefined,
  sortBy: 'updatedAt',
  sortOrder: 'desc',
};

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      user: null,
      setUser: (user) => set({ user }),

      isDark: false,
      toggleDark: () => {
        const next = !get().isDark;
        if (next) document.documentElement.classList.add('dark');
        else document.documentElement.classList.remove('dark');
        set({ isDark: next });
      },

      sidebarOpen: true,
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),

      types: DEFAULT_TYPES,
      selectedTypeId: null,
      setSelectedTypeId: (id) =>
        set({ selectedTypeId: id, filterState: { ...get().filterState, subcategoryId: undefined } }),
      addType: (type) => set((s) => ({ types: [...s.types, type] })),
      updateType: (type) =>
        set((s) => ({ types: s.types.map((t) => (t.id === type.id ? type : t)) })),
      deleteType: (id) =>
        set((s) => ({
          types: s.types.filter((t) => t.id !== id),
          notes: s.notes.filter((n) => n.typeId !== id),
          selectedTypeId: s.selectedTypeId === id ? null : s.selectedTypeId,
        })),

      notes: [],
      selectedNoteId: null,
      setSelectedNoteId: (id) => set({ selectedNoteId: id, editorOpen: true }),
      editorOpen: false,
      openNewNote: () => set({ selectedNoteId: null, editorOpen: true }),
      closeEditor: () => set({ editorOpen: false, selectedNoteId: null }),

      addNote: (noteData) => {
        const now = new Date().toISOString();
        const note: Note = {
          id: crypto.randomUUID(),
          ...noteData,
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({ notes: [note, ...s.notes], selectedNoteId: note.id, editorOpen: true }));
      },

      updateNote: (id, updates) =>
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n
          ),
        })),

      deleteNote: (id) =>
        set((s) => ({
          notes: s.notes.filter((n) => n.id !== id),
          selectedNoteId: s.selectedNoteId === id ? null : s.selectedNoteId,
          editorOpen: s.selectedNoteId === id ? false : s.editorOpen,
        })),

      searchQuery: '',
      setSearchQuery: (searchQuery) => set({ searchQuery }),

      showFilters: false,
      toggleShowFilters: () => set((s) => ({ showFilters: !s.showFilters })),
      filterState: DEFAULT_FILTER,
      setFilterState: (f) => set((s) => ({ filterState: { ...s.filterState, ...f } })),
      clearFilters: () => set({ filterState: DEFAULT_FILTER, searchQuery: '', selectedTypeId: null }),

      getFilteredNotes: () => {
        const { notes, searchQuery, selectedTypeId, filterState } = get();
        let result = [...notes];

        if (selectedTypeId) result = result.filter((n) => n.typeId === selectedTypeId);
        if (filterState.typeId) result = result.filter((n) => n.typeId === filterState.typeId);
        if (filterState.subcategoryId)
          result = result.filter((n) => n.subcategoryId === filterState.subcategoryId);
        if (filterState.dateFrom)
          result = result.filter((n) => n.createdAt >= filterState.dateFrom!);
        if (filterState.dateTo)
          result = result.filter((n) => n.createdAt <= filterState.dateTo! + 'T23:59:59.999Z');

        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          result = result.filter(
            (n) => n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q)
          );
        }

        result.sort((a, b) => {
          if (filterState.sortBy === 'dueDate') {
            if (!a.dueDate && !b.dueDate) return 0;
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;
            const cmp = a.dueDate < b.dueDate ? -1 : a.dueDate > b.dueDate ? 1 : 0;
            return filterState.sortOrder === 'asc' ? cmp : -cmp;
          }
          if (filterState.sortBy === 'title') {
            const cmp = a.title.toLowerCase() < b.title.toLowerCase() ? -1 : 1;
            return filterState.sortOrder === 'asc' ? cmp : -cmp;
          }
          const aVal = filterState.sortBy === 'createdAt' ? a.createdAt : a.updatedAt;
          const bVal = filterState.sortBy === 'createdAt' ? b.createdAt : b.updatedAt;
          const cmp = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
          return filterState.sortOrder === 'asc' ? cmp : -cmp;
        });

        return result;
      },
    }),
    {
      name: 'notes-app-storage',
      partialize: (s) => ({
        notes: s.notes,
        types: s.types,
        isDark: s.isDark,
        sidebarOpen: s.sidebarOpen,
      }),
    }
  )
);
