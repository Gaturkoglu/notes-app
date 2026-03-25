import React from 'react';
import { FileText, Plus } from 'lucide-react';
import { NoteCard } from './NoteCard';
import { useStore } from '../../store/useStore';

export const NoteList: React.FC = () => {
  const { getFilteredNotes, openNewNote, selectedTypeId, types, searchQuery, editorOpen } = useStore();
  const notes = getFilteredNotes();

  const selectedType = types.find((t) => t.id === selectedTypeId);
  const title = selectedType ? `${selectedType.icon} ${selectedType.name}` : 'All Notes';

  // On mobile: hide the list when the editor is open so the editor takes full screen
  return (
    <div className={`flex flex-col h-full bg-white dark:bg-gray-950 border-r border-gray-200 dark:border-gray-800 w-full lg:w-72 xl:w-80 flex-shrink-0 ${editorOpen ? 'hidden lg:flex' : 'flex'}`}>
      {/* List header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-800 flex-shrink-0">
        <h2 className="font-semibold text-gray-900 dark:text-white text-sm">{title}</h2>
        <span className="text-xs text-gray-400">{notes.length}</span>
      </div>

      {/* Notes */}
      <div className="flex-1 overflow-y-auto scrollbar-thin p-3 space-y-2">
        {notes.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-16">
            <div className="w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mb-3">
              <FileText className="w-6 h-6 text-gray-400" />
            </div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
              {searchQuery ? 'No results found' : 'No notes yet'}
            </p>
            {!searchQuery && (
              <button
                onClick={openNewNote}
                className="mt-3 flex items-center gap-1.5 text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                <Plus className="w-4 h-4" />
                Create your first note
              </button>
            )}
          </div>
        ) : (
          notes.map((note) => <NoteCard key={note.id} note={note} />)
        )}
      </div>
    </div>
  );
};
