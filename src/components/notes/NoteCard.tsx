import React from 'react';
import { Pin, Calendar, Clock, Tag } from 'lucide-react';
import { Note } from '../../types';
import { useStore } from '../../store/useStore';
import { format, isPast, isToday, isTomorrow } from 'date-fns';

interface Props {
  note: Note;
}

export const NoteCard: React.FC<Props> = ({ note }) => {
  const { selectedNoteId, setSelectedNoteId, types } = useStore();
  const isSelected = selectedNoteId === note.id;

  const type = types.find((t) => t.id === note.typeId);
  const sub = type?.subcategories.find((s) => s.id === note.subcategoryId);

  const dueDateLabel = (() => {
    if (!note.dueDate) return null;
    const d = new Date(note.dueDate);
    if (isToday(d)) return { label: 'Due today', urgent: true };
    if (isTomorrow(d)) return { label: 'Due tomorrow', urgent: false };
    if (isPast(d)) return { label: `Overdue: ${format(d, 'MMM d')}`, urgent: true };
    return { label: `Due ${format(d, 'MMM d')}`, urgent: false };
  })();

  const bodyPreview = note.body.replace(/<[^>]+>/g, '').slice(0, 120);

  return (
    <button
      onClick={() => setSelectedNoteId(note.id)}
      className={`w-full text-left p-3 rounded-xl border transition-all ${
        isSelected
          ? 'bg-indigo-50 dark:bg-indigo-900/30 border-indigo-200 dark:border-indigo-700 shadow-sm'
          : 'bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700 hover:shadow-sm'
      }`}
    >
      <div className="flex items-start justify-between gap-1 mb-1">
        <span className="font-medium text-sm text-gray-900 dark:text-white line-clamp-1 flex-1">
          {note.title || 'Untitled'}
        </span>
        {note.isPinned && <Pin className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />}
      </div>

      {bodyPreview && (
        <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-2">{bodyPreview}</p>
      )}

      <div className="flex flex-wrap items-center gap-1.5">
        {type && (
          <span className="inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-md bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400">
            {type.icon} {type.name}
          </span>
        )}
        {sub && (
          <span className="inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-md bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-500">
            <Tag className="w-2.5 h-2.5" />
            {sub.name}
          </span>
        )}
        {dueDateLabel && (
          <span className={`inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-md font-medium ${
            dueDateLabel.urgent
              ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
              : 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400'
          }`}>
            <Clock className="w-2.5 h-2.5" />
            {dueDateLabel.label}
          </span>
        )}
      </div>

      <div className="mt-2 flex items-center gap-1 text-xs text-gray-400 dark:text-gray-600">
        <Calendar className="w-3 h-3" />
        {format(new Date(note.updatedAt), 'MMM d, yyyy')}
      </div>
    </button>
  );
};
