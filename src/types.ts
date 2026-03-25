// Single source of truth — all types defined here

export interface Subcategory {
  id: string;
  name: string;
  typeId: string;
}

export interface NoteType {
  id: string;
  name: string;
  icon: string;
  color: string;
  subcategories: Subcategory[];
}

export interface Note {
  id: string;
  title: string;
  body: string;
  typeId: string;
  subcategoryId?: string;
  createdAt: string;   // ISO string
  updatedAt: string;   // ISO string
  dueDate?: string;    // ISO date string (YYYY-MM-DD), optional
  isPinned?: boolean;
}

export interface FilterState {
  typeId?: string;
  subcategoryId?: string;
  dateFrom?: string;
  dateTo?: string;
  sortBy: 'createdAt' | 'updatedAt' | 'dueDate' | 'title';
  sortOrder: 'asc' | 'desc';
}

export interface AppUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}
