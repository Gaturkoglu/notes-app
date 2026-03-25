import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, ChevronRight, Plus, Home, Trash2 } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { Subcategory } from '../../types';

export const Sidebar: React.FC = () => {
  const {
    sidebarOpen, types, selectedTypeId, setSelectedTypeId,
    filterState, setFilterState, deleteType, addType, updateType,
  } = useStore();

  const [expandedTypes, setExpandedTypes] = useState<Set<string>>(new Set());
  const [hoveredTypeId, setHoveredTypeId] = useState<string | null>(null);
  const [hoveredSubId, setHoveredSubId] = useState<string | null>(null);

  // Add category state
  const [showAddType, setShowAddType] = useState(false);
  const [newTypeName, setNewTypeName] = useState('');
  const [newTypeIcon, setNewTypeIcon] = useState('📁');

  // Add subcategory state — tracks which typeId has the inline input open
  const [addingSubForTypeId, setAddingSubForTypeId] = useState<string | null>(null);
  const [newSubName, setNewSubName] = useState('');
  const subInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (addingSubForTypeId && subInputRef.current) {
      subInputRef.current.focus();
    }
  }, [addingSubForTypeId]);

  if (!sidebarOpen) return null;

  const toggleExpand = (id: string) => {
    setExpandedTypes((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const ensureExpanded = (id: string) => {
    setExpandedTypes((prev) => new Set([...prev, id]));
  };

  const handleSelectType = (id: string | null) => {
    setSelectedTypeId(id);
    setFilterState({ subcategoryId: undefined, typeId: undefined });
  };

  const handleSelectSub = (sub: Subcategory) => {
    setSelectedTypeId(sub.typeId);
    setFilterState({ subcategoryId: sub.id, typeId: undefined });
  };

  const handleDeleteType = (e: React.MouseEvent, id: string, name: string) => {
    e.stopPropagation();
    if (confirm(`Delete category "${name}"? All notes in this category will also be deleted.`)) {
      deleteType(id);
    }
  };

  const handleDeleteSub = (e: React.MouseEvent, typeId: string, subId: string, subName: string) => {
    e.stopPropagation();
    if (confirm(`Delete subcategory "${subName}"?`)) {
      const type = types.find((t) => t.id === typeId);
      if (!type) return;
      updateType({ ...type, subcategories: type.subcategories.filter((s) => s.id !== subId) });
      // Clear filter if deleted sub was selected
      if (filterState.subcategoryId === subId) {
        setFilterState({ subcategoryId: undefined });
      }
    }
  };

  const handleAddType = () => {
    if (!newTypeName.trim()) return;
    const id = newTypeName.toLowerCase().replace(/\s+/g, '-') + '-' + Date.now();
    addType({ id, name: newTypeName.trim(), icon: newTypeIcon, color: '#6366F1', subcategories: [] });
    setNewTypeName('');
    setNewTypeIcon('📁');
    setShowAddType(false);
  };

  const handleOpenAddSub = (e: React.MouseEvent, typeId: string) => {
    e.stopPropagation();
    ensureExpanded(typeId);
    setAddingSubForTypeId(typeId);
    setNewSubName('');
  };

  const handleAddSub = (typeId: string) => {
    if (!newSubName.trim()) {
      setAddingSubForTypeId(null);
      return;
    }
    const type = types.find((t) => t.id === typeId);
    if (!type) return;
    const subId = typeId + '-' + newSubName.toLowerCase().replace(/\s+/g, '-') + '-' + Date.now();
    updateType({
      ...type,
      subcategories: [
        ...type.subcategories,
        { id: subId, name: newSubName.trim(), typeId },
      ],
    });
    setNewSubName('');
    setAddingSubForTypeId(null);
  };

  const ICONS = ['📁','🏠','👶','🏨','🗺️','💰','🧭','🔬','❤️','📝','⭐','🎯','💡','📚','🎨','🏋️','🌍','✈️','🍽️','🎵','💼','🏖️','🚗','🐾'];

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

        <div className="mt-3 mb-1 px-3 flex items-center justify-between">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Categories</span>
          <span className="text-xs text-gray-400">{types.length}</span>
        </div>

        {types.map((type) => {
          const isExpanded = expandedTypes.has(type.id);
          const isSelected = selectedTypeId === type.id && !filterState.subcategoryId;
          const isHovered = hoveredTypeId === type.id;

          return (
            <div key={type.id}>
              {/* Category row */}
              <div
                className="flex items-center group"
                onMouseEnter={() => setHoveredTypeId(type.id)}
                onMouseLeave={() => setHoveredTypeId(null)}
              >
                <button
                  onClick={() => handleSelectType(type.id)}
                  className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors min-w-0 ${
                    isSelected
                      ? 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                >
                  <span className="flex-shrink-0">{type.icon}</span>
                  <span className="truncate">{type.name}</span>
                </button>

                {/* Add subcategory button — visible on hover */}
                <button
                  onClick={(e) => handleOpenAddSub(e, type.id)}
                  className={`p-1.5 rounded flex-shrink-0 transition-all ${
                    isHovered
                      ? 'text-gray-400 hover:text-indigo-500 dark:hover:text-indigo-400 opacity-100'
                      : 'opacity-0 pointer-events-none'
                  }`}
                  title="Add subcategory"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>

                {/* Expand/collapse */}
                {(type.subcategories.length > 0 || addingSubForTypeId === type.id) && (
                  <button
                    onClick={() => toggleExpand(type.id)}
                    className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded flex-shrink-0"
                  >
                    {isExpanded
                      ? <ChevronDown className="w-3.5 h-3.5" />
                      : <ChevronRight className="w-3.5 h-3.5" />}
                  </button>
                )}

                {/* Delete category button — visible on hover */}
                <button
                  onClick={(e) => handleDeleteType(e, type.id, type.name)}
                  className={`p-1.5 rounded flex-shrink-0 transition-all ${
                    isHovered
                      ? 'text-gray-400 hover:text-red-500 dark:hover:text-red-400 opacity-100'
                      : 'opacity-0 pointer-events-none'
                  }`}
                  title={`Delete "${type.name}"`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Subcategories list */}
              {isExpanded && (
                <div>
                  {type.subcategories.map((sub) => {
                    const isSubSelected = filterState.subcategoryId === sub.id;
                    const isSubHovered = hoveredSubId === sub.id;
                    return (
                      <div
                        key={sub.id}
                        className="flex items-center group/sub"
                        onMouseEnter={() => setHoveredSubId(sub.id)}
                        onMouseLeave={() => setHoveredSubId(null)}
                      >
                        <button
                          onClick={() => handleSelectSub(sub)}
                          className={`flex-1 flex items-center gap-2 pl-9 pr-2 py-1.5 rounded-lg text-sm transition-colors min-w-0 ${
                            isSubSelected
                              ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-medium'
                              : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-700 dark:hover:text-gray-200'
                          }`}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-current opacity-60 flex-shrink-0" />
                          <span className="truncate">{sub.name}</span>
                        </button>

                        {/* Delete subcategory — visible on hover */}
                        <button
                          onClick={(e) => handleDeleteSub(e, type.id, sub.id, sub.name)}
                          className={`p-1 mr-1 rounded flex-shrink-0 transition-all ${
                            isSubHovered
                              ? 'text-gray-400 hover:text-red-500 dark:hover:text-red-400 opacity-100'
                              : 'opacity-0 pointer-events-none'
                          }`}
                          title={`Delete "${sub.name}"`}
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    );
                  })}

                  {/* Inline add subcategory input */}
                  {addingSubForTypeId === type.id ? (
                    <div className="pl-8 pr-2 py-1.5 flex items-center gap-1.5">
                      <input
                        ref={subInputRef}
                        value={newSubName}
                        onChange={(e) => setNewSubName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleAddSub(type.id);
                          if (e.key === 'Escape') setAddingSubForTypeId(null);
                        }}
                        onBlur={() => {
                          // small delay so clicking "Add" button still works
                          setTimeout(() => setAddingSubForTypeId(null), 150);
                        }}
                        placeholder="Subcategory name..."
                        className="flex-1 min-w-0 px-2 py-1 text-xs rounded border border-indigo-300 dark:border-indigo-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                      />
                      <button
                        onMouseDown={(e) => e.preventDefault()} // prevent blur firing before click
                        onClick={() => handleAddSub(type.id)}
                        className="px-2 py-1 text-xs bg-indigo-600 hover:bg-indigo-700 text-white rounded font-medium flex-shrink-0"
                      >
                        Add
                      </button>
                    </div>
                  ) : (
                    /* "＋ Add subcategory" link shown at the bottom of the expanded list */
                    <button
                      onClick={(e) => handleOpenAddSub(e, type.id)}
                      className="w-full flex items-center gap-1.5 pl-9 pr-3 py-1 text-xs text-gray-400 dark:text-gray-600 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors"
                    >
                      <Plus className="w-3 h-3" />
                      Add subcategory
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add Category Panel */}
      <div className="p-2 border-t border-gray-200 dark:border-gray-800">
        {showAddType ? (
          <div className="p-2 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 space-y-2">
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Pick an icon</p>
            <div className="flex flex-wrap gap-1">
              {ICONS.map((ic) => (
                <button
                  key={ic}
                  onClick={() => setNewTypeIcon(ic)}
                  className={`text-base p-1 rounded transition-colors ${
                    newTypeIcon === ic
                      ? 'bg-indigo-100 dark:bg-indigo-900 ring-1 ring-indigo-400'
                      : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  {ic}
                </button>
              ))}
            </div>
            <input
              autoFocus
              value={newTypeName}
              onChange={(e) => setNewTypeName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAddType();
                if (e.key === 'Escape') { setShowAddType(false); setNewTypeName(''); }
              }}
              placeholder="Category name..."
              className="w-full px-2 py-1.5 text-sm rounded border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            <div className="flex gap-1.5">
              <button
                onClick={handleAddType}
                className="flex-1 py-1.5 text-xs bg-indigo-600 hover:bg-indigo-700 text-white rounded font-medium transition-colors"
              >
                Add
              </button>
              <button
                onClick={() => { setShowAddType(false); setNewTypeName(''); }}
                className="flex-1 py-1.5 text-xs bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded font-medium transition-colors"
              >
                Cancel
              </button>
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
