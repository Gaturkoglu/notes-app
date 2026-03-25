import React from 'react';
import { X, ArrowUpDown } from 'lucide-react';
import { useStore } from '../../store/useStore';

export const FilterBar: React.FC = () => {
  const { showFilters, filterState, setFilterState, clearFilters, types } = useStore();

  if (!showFilters) return null;

  const selectedType = types.find((t) => t.id === filterState.typeId);

  const SORT_OPTIONS = [
    { value: 'updatedAt', label: 'Last Modified' },
    { value: 'createdAt', label: 'Date Created' },
    { value: 'dueDate', label: 'Due Date' },
    { value: 'title', label: 'Title' },
  ];

  const hasFilters = filterState.typeId || filterState.subcategoryId || filterState.dateFrom || filterState.dateTo;

  return (
    <div className="flex flex-wrap items-center gap-2 px-4 py-2.5 bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-800 flex-shrink-0">
      {/* Sort by */}
      <div className="flex items-center gap-1.5">
        <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
        <select
          value={filterState.sortBy}
          onChange={(e) => setFilterState({ sortBy: e.target.value as typeof filterState.sortBy })}
          className="text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-1.5 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        <button
          onClick={() => setFilterState({ sortOrder: filterState.sortOrder === 'asc' ? 'desc' : 'asc' })}
          className="px-2 py-1.5 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          title="Toggle sort direction"
        >
          {filterState.sortOrder === 'asc' ? '↑ Asc' : '↓ Desc'}
        </button>
      </div>

      <div className="w-px h-5 bg-gray-200 dark:bg-gray-700" />

      {/* Filter by Type */}
      <select
        value={filterState.typeId || ''}
        onChange={(e) => setFilterState({ typeId: e.target.value || undefined, subcategoryId: undefined })}
        className="text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-1.5 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      >
        <option value="">All Categories</option>
        {types.map((t) => <option key={t.id} value={t.id}>{t.icon} {t.name}</option>)}
      </select>

      {/* Filter by Subcategory */}
      {selectedType && selectedType.subcategories.length > 0 && (
        <select
          value={filterState.subcategoryId || ''}
          onChange={(e) => setFilterState({ subcategoryId: e.target.value || undefined })}
          className="text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-1.5 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">All Subcategories</option>
          {selectedType.subcategories.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      )}

      {/* Date range */}
      <div className="flex items-center gap-1.5">
        <span className="text-xs text-gray-400">From</span>
        <input
          type="date"
          value={filterState.dateFrom || ''}
          onChange={(e) => setFilterState({ dateFrom: e.target.value || undefined })}
          className="text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-1.5 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <span className="text-xs text-gray-400">To</span>
        <input
          type="date"
          value={filterState.dateTo || ''}
          onChange={(e) => setFilterState({ dateTo: e.target.value || undefined })}
          className="text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-1.5 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>

      {/* Clear filters */}
      {hasFilters && (
        <button
          onClick={clearFilters}
          className="flex items-center gap-1 text-sm text-red-500 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 ml-auto"
        >
          <X className="w-3.5 h-3.5" />
          Clear filters
        </button>
      )}
    </div>
  );
};
