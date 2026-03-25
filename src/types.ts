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
  createdAt: string;
  updatedAt: string;
  dueDate?: string;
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
