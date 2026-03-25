import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Plus, Home } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { NoteType, Subcategory } from '../../types';

export const Sidebar: React.FC = () => {
  const { sidebarOpen, types, selectedTypeId, setSelectedTypeId, filterState, setFilterState } = useStore();
  const [expandedTypes, setExpandedTypes] = useState<Set<string>>(new Set());
  const [showAddType, setShowAddType] = useState(false);
  const [newTypeName, setNewTypeName] = useState('');
  const [newTypeIcon, setNewTypeIcon] = useState('📁');

  if (!sidebarOpen) return null;

  const toggleExpand = (id: string) => {
    setExpandedTypes((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectType = (id: string | null) => {
    setSelectedTypeId(id);
    setFilterState({ subcategoryId: undefined, typeId: undefined });
  };

  const handleSelectSub = (sub: Subcategory) => {
    setSelectedTypeId(sub.typeId);
    setFilterState({ subcategoryId: sub.id, typeId: undefined });
  };

  const handleAddType = () => {
    if (!newTypeName.trim()) return;
    const { addType } = useStore.getState();
    const id = newTypeName.toLowerCase().replace(/\s+/g, '-') + '-' + Date.now();
    addType({ id, name: newTypeName.trim(), icon: newTypeIcon, color: '#6366F1', subcategories: [] });
    setNewTypeName('');
    setNewTypeIcon('📁');
    setShowAddType(false);
  };

  const ICONS = ['📁','🏠','👶','🏨','🗺️','💰','🧭','🔬','❤️','📝','⭐','🎯','💡','📚','🎨','🏋️','🌍','✈️'];

  return (
    <aside className="w-56 lg:w-60 flex-shrink-0 h-full bg-gray-50 dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto p-2">
        {/* All Notes */}
        <button
          onClick={() => handleSelectType(null)}
          className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors mb-1 ${
            !selectedTypeId && !filterState.subcategoryId
              ? 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300'
              : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
          }`}
        >
          <Home className="w-4 h-4" />
          All Notes
        </button>

        <div className="mt-2 mb-1 px-3">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Categories</span>
        </div>

        {types.map((type) => {
          const isExpanded = expandedTypes.has(type.id);
          const isSelected = selectedTypeId === type.id && !filterState.subcategoryId;
          return (
            <div key={type.id}>
              <div className="flex items-center group">
                <button
                  onClick={() => handleSelectType(type.id)}
                  className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isSelected
                      ? 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                >
                  <span>{type.icon}</span>
                  <span className="truncate">{type.name}</span>
                </button>
                {type.subcategories.length > 0 && (
                  <button
                    onClick={() => toggleExpand(type.id)}
                    className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded"
                  >
                    {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                  </button>
                )}
              </div>

              {isExpanded && type.subcategories.map((sub) => {
                const isSubSelected = filterState.subcategoryId === sub.id;
                return (
                  <button
                    key={sub.id}
                    onClick={() => handleSelectSub(sub)}
                    className={`w-full flex items-center gap-2 pl-9 pr-3 py-1.5 rounded-lg text-sm transition-colors ${
                      isSubSelected
                        ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-medium'
                        : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-700 dark:hover:text-gray-200'
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-current opacity-60" />
                    {sub.name}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Add Category */}
      <div className="p-2 border-t border-gray-200 dark:border-gray-800">
        {showAddType ? (
          <div className="p-2 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 space-y-2">
            <div className="flex flex-wrap gap-1">
              {ICONS.map((ic) => (
                <button
                  key={ic}
                  onClick={() => setNewTypeIcon(ic)}
                  className={`text-base p-1 rounded ${newTypeIcon === ic ? 'bg-indigo-100 dark:bg-indigo-900' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                >
                  {ic}
                </button>
              ))}
            </div>
            <input
              autoFocus
              value={newTypeName}
              onChange={(e) => setNewTypeName(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleAddType(); if (e.key === 'Escape') setShowAddType(false); }}
              placeholder="Category name..."
              className="w-full px-2 py-1.5 text-sm rounded border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            <div className="flex gap-1">
              <button onClick={handleAddType} className="flex-1 py-1 text-xs bg-indigo-600 hover:bg-indigo-700 text-white rounded font-medium">Add</button>
              <button onClick={() => setShowAddType(false)} className="flex-1 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded font-medium">Cancel</button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setShowAddType(true)}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Category
          </button>
        )}
      </div>
    </aside>
  );
};
