import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, ChevronRight, Layers, X, Plus, Trash2, MoreHorizontal } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { NoteType } from '../../types';

const PRESET_COLORS = [
  '#6366F1', '#8B5CF6', '#EC4899', '#EF4444',
  '#F97316', '#F59E0B', '#10B981', '#3B82F6',
  '#14B8A6', '#64748B',
];

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

export const Sidebar: React.FC = () => {
  const {
    types, notes, selectedTypeId, selectedSubcategoryId,
    selectType, selectSubcategory, sidebarOpen, setSidebarOpen,
    addType, updateType, deleteType,
  } = useStore();

  const [expandedTypes, setExpandedTypes] = useState<Set<string>>(new Set());
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);

  // New category form state
  const [showNewType, setShowNewType] = useState(false);
  const [newTypeName, setNewTypeName] = useState('');
  const [newTypeIcon, setNewTypeIcon] = useState('📁');
  const [newTypeColor, setNewTypeColor] = useState('#6366F1');
  const newTypeInputRef = useRef<HTMLInputElement>(null);

  // New subcategory form state (keyed by typeId)
  const [addingSubTo, setAddingSubTo] = useState<string | null>(null);
  const [newSubName, setNewSubName] = useState('');
  const newSubInputRef = useRef<HTMLInputElement>(null);

  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (showNewType) setTimeout(() => newTypeInputRef.current?.focus(), 50);
  }, [showNewType]);

  useEffect(() => {
    if (addingSubTo) setTimeout(() => newSubInputRef.current?.focus(), 50);
  }, [addingSubTo]);

  // Close menu on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpenId(null);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const toggleExpand = (typeId: string) => {
    setExpandedTypes((prev) => {
      const next = new Set(prev);
      if (next.has(typeId)) next.delete(typeId);
      else next.add(typeId);
      return next;
    });
  };

  const countForType = (typeId: string) =>
    notes.filter((n) => n.typeId === typeId).length;

  const countForSub = (subId: string) =>
    notes.filter((n) => n.subcategoryId === subId).length;

  const totalNotes = notes.length;

  const handleAddType = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTypeName.trim()) return;
    addType({ name: newTypeName.trim(), icon: newTypeIcon, color: newTypeColor, subcategories: [] });
    setNewTypeName('');
    setNewTypeIcon('📁');
    setNewTypeColor('#6366F1');
    setShowNewType(false);
  };

  const handleAddSub = (e: React.FormEvent, typeId: string) => {
    e.preventDefault();
    if (!newSubName.trim()) return;
    const type = types.find((t) => t.id === typeId);
    if (!type) return;
    const newSub = { id: generateId(), name: newSubName.trim(), typeId };
    updateType(typeId, { subcategories: [...type.subcategories, newSub] });
    setNewSubName('');
    setAddingSubTo(null);
    // Auto-expand so the new sub is visible
    setExpandedTypes((prev) => new Set(prev).add(typeId));
  };

  const handleDeleteSub = (typeId: string, subId: string) => {
    const type = types.find((t) => t.id === typeId);
    if (!type) return;
    updateType(typeId, { subcategories: type.subcategories.filter((s) => s.id !== subId) });
  };

  const handleDeleteType = (typeId: string) => {
    if (!confirm('Delete this category? Notes in it will become uncategorized.')) return;
    deleteType(typeId);
    if (selectedTypeId === typeId) { selectType(null); selectSubcategory(null); }
  };

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`
          fixed lg:relative inset-y-0 left-0 z-30 lg:z-auto
          w-64 flex flex-col
          bg-gray-50 dark:bg-gray-900
          border-r border-gray-200 dark:border-gray-800
          transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          ${!sidebarOpen ? 'lg:w-0 lg:overflow-hidden lg:border-0' : ''}
        `}
      >
        {/* Sidebar header */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-gray-200 dark:border-gray-800">
          <h2 className="font-semibold text-gray-900 dark:text-white text-sm uppercase tracking-wider">Categories</h2>
          <div className="flex items-center gap-1">
            <button
              onClick={() => { setShowNewType((v) => !v); setMenuOpenId(null); }}
              className="p-1 rounded-md text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              title="Add category"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1 rounded-md text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* New category form */}
        {showNewType && (
          <form onSubmit={handleAddType} className="px-3 pt-3 pb-2 border-b border-gray-200 dark:border-gray-800 space-y-2">
            <div className="flex gap-2">
              {/* Emoji picker (simple text input) */}
              <input
                type="text"
                value={newTypeIcon}
                onChange={(e) => setNewTypeIcon(e.target.value)}
                maxLength={2}
                className="w-10 text-center text-lg border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-400/30"
                title="Icon (emoji)"
              />
              <input
                ref={newTypeInputRef}
                type="text"
                value={newTypeName}
                onChange={(e) => setNewTypeName(e.target.value)}
                placeholder="Category name"
                className="flex-1 text-sm px-3 py-1.5 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/30"
              />
            </div>
            {/* Color picker */}
            <div className="flex gap-1.5 flex-wrap">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setNewTypeColor(c)}
                  className="w-5 h-5 rounded-full border-2 transition-transform hover:scale-110"
                  style={{
                    backgroundColor: c,
                    borderColor: newTypeColor === c ? '#fff' : 'transparent',
                    boxShadow: newTypeColor === c ? `0 0 0 2px ${c}` : 'none',
                  }}
                />
              ))}
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={!newTypeName.trim()}
                className="flex-1 text-xs font-medium bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white py-1.5 rounded-lg transition-colors"
              >
                Add Category
              </button>
              <button
                type="button"
                onClick={() => { setShowNewType(false); setNewTypeName(''); }}
                className="px-3 text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 border border-gray-200 dark:border-gray-700 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* All Notes */}
        <div className="px-3 pt-3">
          <button
            onClick={() => { selectType(null); selectSubcategory(null); }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedTypeId === null && selectedSubcategoryId === null
                ? 'bg-indigo-600 text-white'
                : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4" />
              <span>All Notes</span>
            </div>
            <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${
              selectedTypeId === null
                ? 'bg-white/20 text-white'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
            }`}>
              {totalNotes}
            </span>
          </button>
        </div>

        {/* Types list */}
        <nav className="flex-1 overflow-y-auto scrollbar-thin px-3 py-2 space-y-0.5" ref={menuRef}>
          {types.map((type: NoteType) => {
            const isSelected = selectedTypeId === type.id;
            const isExpanded = expandedTypes.has(type.id);
            const count = countForType(type.id);
            const menuOpen = menuOpenId === type.id;

            return (
              <div key={type.id}>
                {/* Type row */}
                <div className="group flex items-center gap-1">
                  <button
                    onClick={() => { selectType(type.id); selectSubcategory(null); }}
                    className={`flex-1 flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors min-w-0 ${
                      isSelected && selectedSubcategoryId === null
                        ? 'text-white'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                    }`}
                    style={isSelected && selectedSubcategoryId === null ? { backgroundColor: type.color } : {}}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-base flex-shrink-0">{type.icon}</span>
                      <span className="truncate">{type.name}</span>
                    </div>
                    <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium flex-shrink-0 ${
                      isSelected && selectedSubcategoryId === null
                        ? 'bg-white/20 text-white'
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                    }`}>
                      {count}
                    </span>
                  </button>

                  {/* Expand toggle */}
                  <button
                    onClick={() => toggleExpand(type.id)}
                    className="p-1.5 rounded text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                    title={isExpanded ? 'Collapse' : 'Expand'}
                  >
                    {isExpanded
                      ? <ChevronDown className="w-3.5 h-3.5" />
                      : <ChevronRight className="w-3.5 h-3.5" />
                    }
                  </button>

                  {/* More menu */}
                  <div className="relative">
                    <button
                      onClick={() => setMenuOpenId(menuOpen ? null : type.id)}
                      className="p-1.5 rounded text-gray-300 dark:text-gray-600 group-hover:text-gray-400 dark:group-hover:text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                      title="Options"
                    >
                      <MoreHorizontal className="w-3.5 h-3.5" />
                    </button>

                    {menuOpen && (
                      <div className="absolute right-0 top-full mt-1 w-44 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg z-50 py-1 text-sm">
                        <button
                          onClick={() => {
                            setAddingSubTo(type.id);
                            setExpandedTypes((prev) => new Set(prev).add(type.id));
                            setMenuOpenId(null);
                          }}
                          className="w-full flex items-center gap-2 px-3 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Add subcategory
                        </button>
                        <button
                          onClick={() => { handleDeleteType(type.id); setMenuOpenId(null); }}
                          className="w-full flex items-center gap-2 px-3 py-2 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete category
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Subcategories */}
                {isExpanded && (
                  <div className="ml-4 mt-0.5 space-y-0.5">
                    {type.subcategories.map((sub) => {
                      const subSelected = selectedSubcategoryId === sub.id;
                      return (
                        <div key={sub.id} className="group flex items-center gap-1">
                          <button
                            onClick={() => { selectType(type.id); selectSubcategory(sub.id); }}
                            className={`flex-1 flex items-center justify-between px-3 py-1.5 rounded-lg text-xs font-medium transition-colors min-w-0 ${
                              subSelected
                                ? 'text-white'
                                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                            }`}
                            style={subSelected ? { backgroundColor: type.color } : {}}
                          >
                            <span className="truncate">{sub.name}</span>
                            <span className={`px-1.5 py-0.5 rounded-full text-xs flex-shrink-0 ${
                              subSelected
                                ? 'bg-white/20 text-white'
                                : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                            }`}>
                              {countForSub(sub.id)}
                            </span>
                          </button>
                          <button
                            onClick={() => handleDeleteSub(type.id, sub.id)}
                            className="p-1 rounded opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-400 dark:text-gray-600 dark:hover:text-red-400 transition-all"
                            title="Remove subcategory"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      );
                    })}

                    {/* Add subcategory inline form */}
                    {addingSubTo === type.id ? (
                      <form
                        onSubmit={(e) => handleAddSub(e, type.id)}
                        className="flex items-center gap-1 mt-1"
                      >
                        <input
                          ref={newSubInputRef}
                          type="text"
                          value={newSubName}
                          onChange={(e) => setNewSubName(e.target.value)}
                          placeholder="Subcategory name"
                          className="flex-1 text-xs px-2 py-1.5 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-400/30"
                          onKeyDown={(e) => e.key === 'Escape' && setAddingSubTo(null)}
                        />
                        <button
                          type="submit"
                          disabled={!newSubName.trim()}
                          className="p-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white transition-colors"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => { setAddingSubTo(null); setNewSubName(''); }}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </form>
                    ) : (
                      <button
                        onClick={() => setAddingSubTo(type.id)}
                        className="w-full flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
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
        </nav>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-gray-200 dark:border-gray-800">
          <p className="text-xs text-gray-400 text-center">{totalNotes} note{totalNotes !== 1 ? 's' : ''} total</p>
        </div>
      </aside>
    </>
  );
};
