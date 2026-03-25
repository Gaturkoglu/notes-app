import React from 'react';
import { X } from 'lucide-react';
import { useStore } from '../../store/useStore';

export const FilterBar: React.FC = () => {
  const { types, filterState, setFilter, resetFilters, showFilters } = useStore();

  if (!showFilters) return null;

  const selectedType = types.find((t) => t.id === filterState.typeId);
  const subcategories = selectedType?.subcategories ?? [];

  return (
    <div className="bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-4 py-3 flex flex-wrap items-center gap-3">
      {/* Type filter */}
      <div className="flex items-center gap-2">
        <label className="text-xs font-medium text-gray-500 dark:text-gray-400">Type</label>
        <select
          value={filterState.typeId ?? ''}
          onChange={(e) => setFilter({ typeId: e.target.value || null, subcategoryId: null })}
          className="text-sm border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-1.5 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-400/30"
        >
          <option value="">All types</option>
          {types.map((t) => (
            <option key={t.id} value={t.id}>{t.icon} {t.name}</option>
          ))}
        </select>
      </div>

      {/* Subcategory filter */}
      {subcategories.length > 0 && (
        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-gray-500 dark:text-gray-400">Subcategory</label>
          <select
            value={filterState.subcategoryId ?? ''}
            onChange={(e) => setFilter({ subcategoryId: e.target.value || null })}
            className="text-sm border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-1.5 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-400/30"
          >
            <option value="">All</option>
            {subcategories.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
      )}

      {/* Date range */}
      <div className="flex items-center gap-2">
        <label className="text-xs font-medium text-gray-500 dark:text-gray-400">From</label>
        <input
          type="date"
          value={filterState.dateFrom}
          onChange={(e) => setFilter({ dateFrom: e.target.value })}
          className="text-sm border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-1.5 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-400/30"
        />
      </div>
      <div className="flex items-center gap-2">
        <label className="text-xs font-medium text-gray-500 dark:text-gray-400">To</label>
        <input
          type="date"
          value={filterState.dateTo}
          onChange={(e) => setFilter({ dateTo: e.target.value })}
          className="text-sm border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-1.5 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-400/30"
        />
      </div>

      {/* Sort */}
      <div className="flex items-center gap-2">
        <label className="text-xs font-medium text-gray-500 dark:text-gray-400">Sort</label>
        <select
          value={filterState.sortBy}
          onChange={(e) => setFilter({ sortBy: e.target.value as 'updatedAt' | 'createdAt' | 'title' | 'dueDate' })}
          className="text-sm border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-1.5 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-400/30"
        >
          <option value="updatedAt">Modified</option>
          <option value="createdAt">Created</option>
          <option value="title">Title</option>
          <option value="dueDate">Due Date</option>
        </select>
        <select
          value={filterState.sortOrder}
          onChange={(e) => setFilter({ sortOrder: e.target.value as 'asc' | 'desc' })}
          className="text-sm border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-1.5 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-400/30"
        >
          <option value="desc">Newest first</option>
          <option value="asc">Oldest first</option>
        </select>
      </div>

      {/* Reset */}
      <button
        onClick={resetFilters}
        className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 px-2 py-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors ml-auto"
      >
        <X className="w-3 h-3" />
        Reset
      </button>
    </div>
  );
};
