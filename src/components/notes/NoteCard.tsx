import React from 'react';
import { Pin, Trash2, Calendar } from 'lucide-react';
import { formatDistanceToNow, format, isPast, isToday } from 'date-fns';
import { Note } from '../../types';
import { useStore } from '../../store/useStore';

interface NoteCardProps {
  note: Note;
}

export const NoteCard: React.FC<NoteCardProps> = ({ note }) => {
  const { types, selectNote, selectedNoteId, deleteNote, pinNote } = useStore();

  const type = types.find((t) => t.id === note.typeId);
  const sub = type?.subcategories.find((s) => s.id === note.subcategoryId);
  const isSelected = selectedNoteId === note.id;

  const preview = note.body.slice(0, 120).replace(/\n+/g, ' ') || 'No content';
  const timeAgo = formatDistanceToNow(new Date(note.updatedAt), { addSuffix: true });
  const dueDateObj = note.dueDate ? new Date(note.dueDate) : null;
  const isOverdue = dueDateObj ? isPast(dueDateObj) && !isToday(dueDateObj) : false;
  const isDueToday = dueDateObj ? isToday(dueDateObj) : false;

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Delete this note?')) deleteNote(note.id);
  };

  const handlePin = (e: React.MouseEvent) => {
    e.stopPropagation();
    pinNote(note.id);
  };

  return (
    <div
      onClick={() => selectNote(note.id)}
      className={`group relative p-4 rounded-xl cursor-pointer transition-all border ${
        isSelected
          ? 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-300 dark:border-indigo-700 shadow-sm'
          : 'bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 hover:border-gray-200 dark:hover:border-gray-700 hover:shadow-sm'
      }`}
    >
      {/* Category badge */}
      {type && (
        <div className="flex items-center gap-1.5 mb-2">
          <span
            className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full"
            style={{ backgroundColor: type.color + '20', color: type.color }}
          >
            <span>{type.icon}</span>
            <span>{type.name}</span>
          </span>
          {sub && (
            <span className="text-xs text-gray-400 dark:text-gray-500">/ {sub.name}</span>
          )}
        </div>
      )}

      {/* Title */}
      <h3 className={`font-semibold text-sm leading-snug mb-1 ${
        isSelected ? 'text-indigo-900 dark:text-indigo-100' : 'text-gray-900 dark:text-white'
      }`}>
        {note.title || <span className="text-gray-400 italic">Untitled</span>}
        {note.isPinned && <Pin className="inline w-3 h-3 ml-1.5 text-amber-500" />}
      </h3>

      {/* Preview */}
      <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed line-clamp-2">
        {preview}
      </p>

      {/* Due date badge */}
      {dueDateObj && (
        <div className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full mt-2 font-medium
          ${isOverdue
            ? 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
            : isDueToday
              ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400'
              : 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'}`}
        >
          <Calendar className="w-3 h-3" />
          {isOverdue ? 'Overdue · ' : isDueToday ? 'Due today · ' : ''}
          {format(dueDateObj, 'MMM d, yyyy')}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-2.5">
        <span className="text-xs text-gray-400 dark:text-gray-500">{timeAgo}</span>

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={handlePin}
            className={`p-1 rounded transition-colors ${
              note.isPinned
                ? 'text-amber-500 hover:text-amber-600'
                : 'text-gray-400 hover:text-gray-600 dark:hover:text-gray-200'
            }`}
            title={note.isPinned ? 'Unpin' : 'Pin'}
          >
            <Pin className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleDelete}
            className="p-1 rounded text-gray-400 hover:text-red-500 transition-colors"
            title="Delete"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
