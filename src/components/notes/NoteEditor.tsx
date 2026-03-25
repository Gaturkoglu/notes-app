import React, { useEffect, useRef, useState, useCallback } from 'react';
import { X, ChevronDown, Tag, Save, Trash2, Pin, Clock, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { useStore } from '../../store/useStore';

export const NoteEditor: React.FC = () => {
  const {
    notes, types, selectedNoteId, isEditorOpen,
    updateNote, deleteNote, pinNote, closeEditor
  } = useStore();

  const note = notes.find((n) => n.id === selectedNoteId);

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [typeId, setTypeId] = useState<string | null>(null);
  const [subcategoryId, setSubcategoryId] = useState<string | null>(null);
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [dueDate, setDueDate] = useState<string>('');
  const [saved, setSaved] = useState(true);

  const titleRef = useRef<HTMLInputElement>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load note into editor
  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setBody(note.body);
      setTypeId(note.typeId);
      setSubcategoryId(note.subcategoryId);
      setTags(note.tags ?? []);
      setDueDate(note.dueDate ? format(new Date(note.dueDate), 'yyyy-MM-dd') : '');
      setSaved(true);
    }
  }, [selectedNoteId]);

  useEffect(() => {
    if (isEditorOpen && !note?.title) {
      setTimeout(() => titleRef.current?.focus(), 100);
    }
  }, [isEditorOpen, selectedNoteId]);

  const autoSave = useCallback(
    (updates: { title?: string; body?: string; typeId?: string | null; subcategoryId?: string | null; tags?: string[]; dueDate?: number | null }) => {
      if (!selectedNoteId) return;
      setSaved(false);
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        updateNote(selectedNoteId, updates);
        setSaved(true);
      }, 500);
    },
    [selectedNoteId, updateNote]
  );

  const parsedDueDate = (d: string) => d ? new Date(d).getTime() : null;

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTitle(e.target.value);
    autoSave({ title: e.target.value, body, typeId, subcategoryId, tags, dueDate: parsedDueDate(dueDate) });
  };

  const handleBodyChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setBody(e.target.value);
    autoSave({ title, body: e.target.value, typeId, subcategoryId, tags, dueDate: parsedDueDate(dueDate) });
  };

  const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value || null;
    setTypeId(val);
    setSubcategoryId(null);
    autoSave({ title, body, typeId: val, subcategoryId: null, tags, dueDate: parsedDueDate(dueDate) });
  };

  const handleSubChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value || null;
    setSubcategoryId(val);
    autoSave({ title, body, typeId, subcategoryId: val, tags, dueDate: parsedDueDate(dueDate) });
  };

  const handleDueDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDueDate(e.target.value);
    autoSave({ title, body, typeId, subcategoryId, tags, dueDate: e.target.value ? new Date(e.target.value).getTime() : null });
  };

  const clearDueDate = () => {
    setDueDate('');
    autoSave({ title, body, typeId, subcategoryId, tags, dueDate: null });
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if ((e.key === 'Enter' || e.key === ',') && tagInput.trim()) {
      e.preventDefault();
      const newTag = tagInput.trim().toLowerCase();
      if (!tags.includes(newTag)) {
        const newTags = [...tags, newTag];
        setTags(newTags);
        autoSave({ title, body, typeId, subcategoryId, tags: newTags, dueDate: parsedDueDate(dueDate) });
      }
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    const newTags = tags.filter((t) => t !== tag);
    setTags(newTags);
    autoSave({ title, body, typeId, subcategoryId, tags: newTags, dueDate: parsedDueDate(dueDate) });
  };

  const handleDelete = () => {
    if (!note) return;
    if (confirm('Delete this note?')) deleteNote(note.id);
  };

  const selectedType = types.find((t) => t.id === typeId);
  const subcategories = selectedType?.subcategories ?? [];

  if (!isEditorOpen || !note) {
    return (
      <div className="hidden lg:flex flex-1 items-center justify-center bg-gray-50 dark:bg-gray-950">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-300 dark:text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </div>
          <p className="text-sm text-gray-400">Select a note or create a new one</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col flex-1 bg-white dark:bg-gray-950
        ${isEditorOpen ? 'fixed inset-0 z-50 lg:static lg:z-auto' : 'hidden lg:flex'}`}
    >
      {/* Editor toolbar */}
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-gray-200 dark:border-gray-800 flex-shrink-0">
        {/* Mobile close */}
        <button
          onClick={closeEditor}
          className="lg:hidden p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Type selector */}
        <div className="flex items-center gap-1 flex-1 min-w-0">
          <div className="relative">
            <select
              value={typeId ?? ''}
              onChange={handleTypeChange}
              className="appearance-none text-xs font-medium pl-2 pr-6 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-400/30 transition"
              style={selectedType ? { borderColor: selectedType.color + '80', color: selectedType.color } : {}}
            >
              <option value="">No category</option>
              {types.map((t) => (
                <option key={t.id} value={t.id}>{t.icon} {t.name}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 pointer-events-none text-gray-400" />
          </div>

          {subcategories.length > 0 && (
            <div className="relative">
              <select
                value={subcategoryId ?? ''}
                onChange={handleSubChange}
                className="appearance-none text-xs pl-2 pr-6 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-400/30 transition"
              >
                <option value="">Subcategory</option>
                {subcategories.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 w-3 h-3 pointer-events-none text-gray-400" />
            </div>
          )}
        </div>

        {/* Save indicator */}
        <div className="flex items-center gap-1 text-xs text-gray-400">
          {saved ? (
            <><Save className="w-3 h-3 text-green-400" /><span className="hidden sm:block">Saved</span></>
          ) : (
            <><Clock className="w-3 h-3 animate-pulse" /><span className="hidden sm:block">Saving...</span></>
          )}
        </div>

        {/* Pin */}
        <button
          onClick={() => note && pinNote(note.id)}
          className={`p-1.5 rounded-lg transition-colors ${
            note?.isPinned
              ? 'text-amber-500 bg-amber-50 dark:bg-amber-900/20'
              : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800'
          }`}
          title={note?.isPinned ? 'Unpin' : 'Pin'}
        >
          <Pin className="w-4 h-4" />
        </button>

        {/* Delete */}
        <button
          onClick={handleDelete}
          className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
          title="Delete note"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Editor content */}
      <div className="flex-1 overflow-y-auto scrollbar-thin px-6 py-5">
        {/* Title */}
        <input
          ref={titleRef}
          type="text"
          value={title}
          onChange={handleTitleChange}
          placeholder="Note title"
          className="w-full text-2xl font-bold text-gray-900 dark:text-white placeholder-gray-300 dark:placeholder-gray-600 bg-transparent border-none outline-none mb-4 resize-none"
        />

        {/* Timestamps */}
        <div className="flex gap-4 text-xs text-gray-400 mb-4">
          <span>Created {format(new Date(note.createdAt), 'MMM d, yyyy h:mm a')}</span>
          <span>·</span>
          <span>Modified {format(new Date(note.updatedAt), 'MMM d, yyyy h:mm a')}</span>
        </div>

        {/* Due date */}
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
          <label className="text-xs text-gray-400 font-medium">Due date</label>
          <input
            type="date"
            value={dueDate}
            onChange={handleDueDateChange}
            className={`text-xs px-2 py-1 rounded-lg border focus:outline-none focus:ring-2 focus:ring-indigo-400/30 transition bg-transparent
              ${dueDate && new Date(dueDate).getTime() < Date.now()
                ? 'border-red-300 dark:border-red-700 text-red-500 dark:text-red-400'
                : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300'}`}
          />
          {dueDate && (
            <button
              onClick={clearDueDate}
              className="text-xs text-gray-400 hover:text-red-400 transition-colors"
              title="Clear due date"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Divider */}
        <hr className="border-gray-100 dark:border-gray-800 mb-4" />

        {/* Body */}
        <textarea
          value={body}
          onChange={handleBodyChange}
          placeholder="Start writing..."
          className="w-full flex-1 note-body bg-transparent border-none outline-none text-gray-800 dark:text-gray-200 placeholder-gray-300 dark:placeholder-gray-600 resize-none min-h-[40vh]"
          style={{ minHeight: '40vh' }}
        />

        {/* Tags */}
        <div className="mt-6 pt-4 border-t border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2 flex-wrap">
            <Tag className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 text-xs bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 px-2 py-1 rounded-full"
              >
                {tag}
                <button
                  onClick={() => removeTag(tag)}
                  className="hover:text-red-400 transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleAddTag}
              placeholder="Add tag..."
              className="text-xs bg-transparent border-none outline-none text-gray-500 dark:text-gray-400 placeholder-gray-300 dark:placeholder-gray-600 min-w-20"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
