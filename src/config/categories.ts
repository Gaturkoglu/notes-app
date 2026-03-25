import { NoteType } from '../types';

export const DEFAULT_TYPES: NoteType[] = [
  {
    id: 'house',
    name: 'House',
    icon: '🏠',
    color: '#F59E0B',
    subcategories: [
      { id: 'house-maintenance', name: 'Maintenance', typeId: 'house' },
      { id: 'house-decor', name: 'Decor', typeId: 'house' },
      { id: 'house-utilities', name: 'Utilities', typeId: 'house' },
      { id: 'house-shopping', name: 'Shopping', typeId: 'house' },
    ],
  },
  {
    id: 'kids',
    name: 'Kids',
    icon: '👶',
    color: '#EC4899',
    subcategories: [
      { id: 'kids-school', name: 'School', typeId: 'kids' },
      { id: 'kids-activities', name: 'Activities', typeId: 'kids' },
      { id: 'kids-health', name: 'Health', typeId: 'kids' },
    ],
  },
  {
    id: 'hotel',
    name: 'Hotel',
    icon: '🏨',
    color: '#8B5CF6',
    subcategories: [
      { id: 'hotel-bookings', name: 'Bookings', typeId: 'hotel' },
      { id: 'hotel-reviews', name: 'Reviews', typeId: 'hotel' },
      { id: 'hotel-preferences', name: 'Preferences', typeId: 'hotel' },
    ],
  },
  {
    id: 'tour-company',
    name: 'Tour Company',
    icon: '🗺️',
    color: '#10B981',
    subcategories: [
      { id: 'tour-marketing', name: 'Marketing', typeId: 'tour-company' },
      { id: 'tour-clients', name: 'Clients', typeId: 'tour-company' },
      { id: 'tour-itineraries', name: 'Itineraries', typeId: 'tour-company' },
      { id: 'tour-operations', name: 'Operations', typeId: 'tour-company' },
    ],
  },
  {
    id: 'finances',
    name: 'Finances',
    icon: '💰',
    color: '#3B82F6',
    subcategories: [
      { id: 'fin-expenses', name: 'Expenses', typeId: 'finances' },
      { id: 'fin-income', name: 'Income', typeId: 'finances' },
      { id: 'fin-taxes', name: 'Taxes', typeId: 'finances' },
      { id: 'fin-investments', name: 'Investments', typeId: 'finances' },
    ],
  },
  {
    id: 'guiding',
    name: 'Guiding',
    icon: '🧭',
    color: '#F97316',
    subcategories: [
      { id: 'guide-routes', name: 'Routes', typeId: 'guiding' },
      { id: 'guide-clients', name: 'Clients', typeId: 'guiding' },
      { id: 'guide-tips', name: 'Tips & Notes', typeId: 'guiding' },
    ],
  },
  {
    id: 'science',
    name: 'Science',
    icon: '🔬',
    color: '#6366F1',
    subcategories: [
      { id: 'sci-research', name: 'Research', typeId: 'science' },
      { id: 'sci-notes', name: 'Field Notes', typeId: 'science' },
      { id: 'sci-references', name: 'References', typeId: 'science' },
    ],
  },
  {
    id: 'health',
    name: 'Health',
    icon: '❤️',
    color: '#EF4444',
    subcategories: [
      { id: 'health-fitness', name: 'Fitness', typeId: 'health' },
      { id: 'health-diet', name: 'Diet', typeId: 'health' },
      { id: 'health-medical', name: 'Medical', typeId: 'health' },
      { id: 'health-mental', name: 'Mental Health', typeId: 'health' },
    ],
  },
];
