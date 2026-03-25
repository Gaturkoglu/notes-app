import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Note, NoteType, FilterState, AppUser } from '../types';
import { DEFAULT_TYPES } from '../config/categories';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

interface AppState {
  notes: Note[];
  types: NoteType[];
  user: AppUser | null;
  selectedTypeId: string | null;
  selectedSubcategoryId: string | null;
  selectedNoteId: string | null;
  isEditorOpen: boolean;
  sidebarOpen: boolean;
  isDark: boolean;
  searchQuery: string;
  showFilters: boolean;
  filterState: FilterState;

  setUser: (user: AppUser | null) => void;
  setNotes: (notes: Note[]) => void;
  addNote: (data: Partial<Note>) => Note;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  selectType: (typeId: string | null) => void;
  selectSubcategory: (subcategoryId: string | null) => void;
  selectNote: (noteId: string | null) => void;
  openNewNote: () => void;
  closeEditor: () => void;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  toggleDark: () => void;
  setSearchQuery: (query: string) => void;
  setFilter: (updates: Partial<FilterState>) => void;
  resetFilters: () => void;
  toggleShowFilters: () => void;
  addType: (type: Omit<NoteType, 'id'>) => void;
  updateType: (id: string, updates: Partial<NoteType>) => void;
  deleteType: (id: string) => void;
  pinNote: (id: string) => void;
  getFilteredNotes: () => Note[];
}

const defaultFilter: FilterState = {
  typeId: null,
  subcategoryId: null,
  dateFrom: '',
  dateTo: '',
  sortBy: 'updatedAt',
  sortOrder: 'desc',
};

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      notes: [],
      types: DEFAULT_TYPES,
      user: null,
      selectedTypeId: null,
      selectedSubcategoryId: null,
      selectedNoteId: null,
      isEditorOpen: false,
      sidebarOpen: true,
      isDark: false,
      searchQuery: '',
      showFilters: false,
      filterState: defaultFilter,

      setUser: (user) => set({ user }),
      setNotes: (notes) => set({ notes }),

      addNote: (data) => {
        const { selectedTypeId, selectedSubcategoryId, user } = get();
        const note: Note = {
          id: generateId(),
          title: data.title ?? 'Untitled',
          body: data.body ?? '',
          typeId: data.typeId ?? selectedTypeId,
          subcategoryId: data.subcategoryId ?? selectedSubcategoryId,
          tags: data.tags ?? [],
          isPinned: data.isPinned ?? false,
          dueDate: data.dueDate ?? null,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          userId: user?.uid ?? 'local',
          ...data,
        };
        set((state) => ({ notes: [note, ...state.notes], selectedNoteId: note.id, isEditorOpen: true }));
        return note;
      },

      updateNote: (id, updates) => {
        set((state) => ({
          notes: state.notes.map((n) =>
            n.id === id ? { ...n, ...updates, updatedAt: Date.now() } : n
          ),
        }));
      },

      deleteNote: (id) => {
        set((state) => ({
          notes: state.notes.filter((n) => n.id !== id),
          selectedNoteId: state.selectedNoteId === id ? null : state.selectedNoteId,
          isEditorOpen: state.selectedNoteId === id ? false : state.isEditorOpen,
        }));
      },

      pinNote: (id) => {
        set((state) => ({
          notes: state.notes.map((n) =>
            n.id === id ? { ...n, isPinned: !n.isPinned, updatedAt: Date.now() } : n
          ),
        }));
      },

      selectType: (typeId) =>
        set({ selectedTypeId: typeId, selectedSubcategoryId: null, selectedNoteId: null, isEditorOpen: false }),

      selectSubcategory: (subcategoryId) =>
        set({ selectedSubcategoryId: subcategoryId, selectedNoteId: null, isEditorOpen: false }),

      selectNote: (noteId) =>
        set({ selectedNoteId: noteId, isEditorOpen: noteId !== null }),

      openNewNote: () => {
        const { addNote } = get();
        addNote({ title: '', body: '' });
      },

      closeEditor: () => set({ isEditorOpen: false, selectedNoteId: null }),

      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),

      toggleDark: () => {
        set((state) => {
          const newDark = !state.isDark;
          if (newDark) {
            document.documentElement.classList.add('dark');
          } else {
            document.documentElement.classList.remove('dark');
          }
          return { isDark: newDark };
        });
      },

      setSearchQuery: (searchQuery) => set({ searchQuery }),

      setFilter: (updates) =>
        set((state) => ({ filterState: { ...state.filterState, ...updates } })),

      resetFilters: () => set({ filterState: defaultFilter, searchQuery: '' }),

      toggleShowFilters: () => set((state) => ({ showFilters: !state.showFilters })),

      addType: (typeData) => {
        const type: NoteType = { ...typeData, id: generateId() };
        set((state) => ({ types: [...state.types, type] }));
      },

      updateType: (id, updates) => {
        set((state) => ({
          types: state.types.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        }));
      },

      deleteType: (id) => {
        set((state) => ({ types: state.types.filter((t) => t.id !== id) }));
      },

      getFilteredNotes: () => {
        const { notes, searchQuery, filterState, selectedTypeId, selectedSubcategoryId } = get();
        let filtered = [...notes];

        // Search
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          filtered = filtered.filter(
            (n) => n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q)
          );
        }

        // Type filter (sidebar selection takes priority)
        const activeTypeId = selectedTypeId ?? filterState.typeId;
        if (activeTypeId) {
          filtered = filtered.filter((n) => n.typeId === activeTypeId);
        }

        // Subcategory filter
        const activeSubId = selectedSubcategoryId ?? filterState.subcategoryId;
        if (activeSubId) {
          filtered = filtered.filter((n) => n.subcategoryId === activeSubId);
        }

        // Date range
        if (filterState.dateFrom) {
          const from = new Date(filterState.dateFrom).getTime();
          filtered = filtered.filter((n) => n.createdAt >= from);
        }
        if (filterState.dateTo) {
          const to = new Date(filterState.dateTo).getTime() + 86400000;
          filtered = filtered.filter((n) => n.createdAt <= to);
        }

        // Sort: pinned first, then by sort criteria
        const { sortBy, sortOrder } = filterState;
        filtered.sort((a, b) => {
          if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
          if (sortBy === 'title') {
            return sortOrder === 'asc'
              ? a.title.localeCompare(b.title)
              : b.title.localeCompare(a.title);
          }
          if (sortBy === 'dueDate') {
            // Notes without a due date always go to the bottom
            if (a.dueDate == null && b.dueDate == null) return 0;
            if (a.dueDate == null) return 1;
            if (b.dueDate == null) return -1;
            return sortOrder === 'asc' ? a.dueDate - b.dueDate : b.dueDate - a.dueDate;
          }
          const aVal = a[sortBy];
          const bVal = b[sortBy];
          return sortOrder === 'asc' ? aVal - bVal : bVal - aVal;
        });

        return filtered;
      },
    }),
    {
      name: 'notes-app-storage',
      partialize: (state) => ({
        notes: state.notes,
        types: state.types,
        isDark: state.isDark,
        filterState: state.filterState,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.isDark) {
          document.documentElement.classList.add('dark');
        }
      },
    }
  )
);
