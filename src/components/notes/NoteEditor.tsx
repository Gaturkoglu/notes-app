import React, { useState, useEffect, useRef } from 'react';
import { X, Trash2, Pin, PinOff, Save, Calendar, ArrowLeft } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { format } from 'date-fns';

export const NoteEditor: React.FC = () => {
  const {
    editorOpen, closeEditor, selectedNoteId, notes,
    addNote, updateNote, deleteNote, types, selectedTypeId,
  } = useStore();

  const selectedNote = notes.find((n) => n.id === selectedNoteId);

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [typeId, setTypeId] = useState('');
  const [subcategoryId, setSubcategoryId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [isPinned, setIsPinned] = useState(false);
  const [dirty, setDirty] = useState(false);
  const saveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (selectedNote) {
      setTitle(selectedNote.title);
      setBody(selectedNote.body);
      setTypeId(selectedNote.typeId || '');
      setSubcategoryId(selectedNote.subcategoryId || '');
      setDueDate(selectedNote.dueDate ? selectedNote.dueDate.slice(0, 10) : '');
      setIsPinned(selectedNote.isPinned || false);
    } else {
      setTitle('');
      setBody('');
      setTypeId(selectedTypeId || types[0]?.id || '');
      setSubcategoryId('');
      setDueDate('');
      setIsPinned(false);
    }
    setDirty(false);
  }, [selectedNoteId, editorOpen]);

  // Auto-save
  useEffect(() => {
    if (!dirty) return;
    if (saveTimeout.current) clearTimeout(saveTimeout.current);
    saveTimeout.current = setTimeout(() => {
      handleSave();
    }, 800);
    return () => { if (saveTimeout.current) clearTimeout(saveTimeout.current); };
  }, [title, body, typeId, subcategoryId, dueDate, isPinned, dirty]);

  const handleSave = () => {
    if (!title.trim() && !body.trim()) return;
    const data = {
      title: title.trim() || 'Untitled',
      body,
      typeId: typeId || types[0]?.id || '',
      subcategoryId: subcategoryId || undefined,
      dueDate: dueDate || undefined,
      isPinned,
    };
    if (selectedNote) {
      updateNote(selectedNote.id, data);
    } else {
      addNote(data);
    }
    setDirty(false);
  };

  const handleDelete = () => {
    if (selectedNote && confirm('Delete this note?')) {
      deleteNote(selectedNote.id);
    }
  };

  const currentType = types.find((t) => t.id === typeId);

  if (!editorOpen) {
    return (
      <div className="hidden lg:flex flex-1 items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-4">
            <Save className="w-7 h-7 text-gray-400" />
          </div>
          <p className="text-gray-500 dark:text-gray-400 font-medium">Select a note or create a new one</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white dark:bg-gray-950 overflow-hidden">
      {/* Editor Header */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-gray-200 dark:border-gray-800 flex-shrink-0">
        {/* Back button — mobile only */}
        <button
          onClick={closeEditor}
          className="lg:hidden p-2 -ml-1 rounded-lg text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors flex-shrink-0"
          title="Back to notes"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 flex-1 min-w-0 overflow-x-auto">
          {/* Type selector */}
          <select
            value={typeId}
            onChange={(e) => { setTypeId(e.target.value); setSubcategoryId(''); setDirty(true); }}
            className="text-sm bg-gray-100 dark:bg-gray-800 border-none rounded-lg px-2 py-1.5 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="">No Category</option>
            {types.map((t) => (
              <option key={t.id} value={t.id}>{t.icon} {t.name}</option>
            ))}
          </select>

          {/* Subcategory selector */}
          {currentType && currentType.subcategories.length > 0 && (
            <select
              value={subcategoryId}
              onChange={(e) => { setSubcategoryId(e.target.value); setDirty(true); }}
              className="text-sm bg-gray-100 dark:bg-gray-800 border-none rounded-lg px-2 py-1.5 text-gray-700 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="">No Subcategory</option>
              {currentType.subcategories.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          )}

          {/* Due date */}
          <div className="flex items-center gap-1.5 bg-gray-100 dark:bg-gray-800 rounded-lg px-2 py-1.5">
            <Calendar className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
            <input
              type="date"
              value={dueDate}
              onChange={(e) => { setDueDate(e.target.value); setDirty(true); }}
              title="Due date (optional)"
              className="text-sm bg-transparent text-gray-700 dark:text-gray-200 focus:outline-none w-28 cursor-pointer"
            />
            {dueDate && (
              <button onClick={() => { setDueDate(''); setDirty(true); }} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-xs">✕</button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1">
          {dirty && (
            <span className="text-xs text-gray-400 dark:text-gray-500 mr-2">Saving...</span>
          )}
          <button
            onClick={() => { setIsPinned(!isPinned); setDirty(true); }}
            className={`p-2 rounded-lg transition-colors ${isPinned ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/30' : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
            title={isPinned ? 'Unpin' : 'Pin note'}
          >
            {isPinned ? <Pin className="w-4 h-4" /> : <PinOff className="w-4 h-4" />}
          </button>
          {selectedNote && (
            <button
              onClick={handleDelete}
              className="p-2 rounded-lg text-gray-400 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              title="Delete note"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Title */}
      <div className="px-6 pt-5 pb-2 flex-shrink-0">
        <input
          type="text"
          value={title}
          onChange={(e) => { setTitle(e.target.value); setDirty(true); }}
          placeholder="Note title..."
          className="w-full text-2xl font-bold text-gray-900 dark:text-white bg-transparent border-none outline-none placeholder-gray-300 dark:placeholder-gray-700"
        />
        {selectedNote && (
          <p className="text-xs text-gray-400 mt-1">
            Last edited {format(new Date(selectedNote.updatedAt), 'MMM d, yyyy · h:mm a')}
          </p>
        )}
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-6 py-2">
        <textarea
          value={body}
          onChange={(e) => { setBody(e.target.value); setDirty(true); }}
          placeholder="Start writing..."
          className="w-full h-full min-h-64 text-base text-gray-700 dark:text-gray-200 bg-transparent border-none outline-none resize-none placeholder-gray-300 dark:placeholder-gray-700 leading-relaxed"
        />
      </div>
    </div>
  );
};
