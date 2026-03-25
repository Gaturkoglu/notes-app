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
  typeId: string | null;
  subcategoryId: string | null;
  tags: string[];
  isPinned: boolean;
  dueDate: number | null;
  createdAt: number;
  updatedAt: number;
  userId: string;
}

export interface FilterState {
  typeId: string | null;
  subcategoryId: string | null;
  dateFrom: string;
  dateTo: string;
  sortBy: 'updatedAt' | 'createdAt' | 'title' | 'dueDate';
  sortOrder: 'asc' | 'desc';
}

export interface AppUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}
