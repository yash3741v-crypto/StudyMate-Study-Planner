import React, { useMemo, useState } from 'react';
import { Calendar, Pencil, Pin, Plus, Search, StickyNote, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import NoteFormModal from '../components/NoteFormModal';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import { NOTE_CATEGORIES } from '../utils/seedData';
import { formatReadableDate } from '../utils/dateUtils';

const CATEGORY_COLORS = {
  Lecture: 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
  'Exam Prep': 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
  Summary: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  Reference: 'bg-purple-50 text-purple-700 dark:bg-purple-500/15 dark:text-purple-300',
  Project: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300',
  Personal: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
};

export default function Notes() {
  const { notes, togglePinNote, deleteNote } = useApp();

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [noteToDelete, setNoteToDelete] = useState(null);

  const categories = useMemo(() => {
    const set = new Set([...NOTE_CATEGORIES, ...notes.map((n) => n.category).filter(Boolean)]);
    return ['All', ...Array.from(set)];
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...notes]
      .filter((n) => {
        if (categoryFilter !== 'All' && n.category !== categoryFilter) return false;
        if (q) {
          return (
            n.title.toLowerCase().includes(q) ||
            n.content.toLowerCase().includes(q) ||
            n.category.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;
        return (b.updatedAt || b.createdAt || '').localeCompare(a.updatedAt || a.createdAt || '');
      });
  }, [notes, query, categoryFilter]);

  const openAdd = () => {
    setEditingNote(null);
    setModalOpen(true);
  };

  const openEdit = (note) => {
    setEditingNote(note);
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Study Notes
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Capture formulas, lecture notes, cheat sheets, and pin what matters most.
          </p>
        </div>
        <button type="button" onClick={openAdd} className="btn-primary shrink-0">
          <Plus className="w-4 h-4" />
          Create Note
        </button>
      </div>

      {/* Search & Category Filter */}
      <div className="card p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes by title, content, or category..."
            className="input-field pl-10 pr-9"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              aria-label="Clear note search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5 items-center">
          {categories.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Notes Grid */}
      {filteredNotes.length === 0 ? (
        <EmptyState
          icon={StickyNote}
          title={notes.length === 0 ? 'No notes yet' : 'No matching notes found'}
          description={
            notes.length === 0
              ? 'Save important definitions, exam formulas, and project ideas right here.'
              : 'Try clearing your search or choosing another note category.'
          }
          actionLabel={notes.length === 0 ? 'Create First Note' : 'Show All Notes'}
          onAction={() => {
            if (notes.length === 0) {
              openAdd();
            } else {
              setQuery('');
              setCategoryFilter('All');
            }
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredNotes.map((note) => (
            <article
              key={note.id}
              className={`group card card-hover p-5 flex flex-col h-full ${
                note.pinned ? 'ring-1 ring-indigo-300 dark:ring-indigo-500/40 bg-indigo-50/20 dark:bg-indigo-500/[0.04]' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <span
                  className={`badge ${
                    CATEGORY_COLORS[note.category] ||
                    'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {note.category}
                </span>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => togglePinNote(note.id)}
                    className={`p-1.5 rounded-lg transition-colors ${
                      note.pinned
                        ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-500/15'
                        : 'text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                    title={note.pinned ? 'Unpin note' : 'Pin note'}
                    aria-label={note.pinned ? 'Unpin note' : 'Pin note'}
                  >
                    <Pin className={`w-4 h-4 ${note.pinned ? 'fill-current' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(note)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 transition-colors"
                    aria-label="Edit note"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setNoteToDelete(note)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
                    aria-label="Delete note"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                {note.title}
              </h3>

              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2.5 whitespace-pre-line line-clamp-6 flex-1 leading-relaxed">
                {note.content || 'No additional content.'}
              </p>

              <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  Created {formatReadableDate(note.createdAt, { includeYear: true })}
                </span>
                {note.pinned && (
                  <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                    Pinned
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <NoteFormModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingNote(null);
        }}
        editingNote={editingNote}
      />

      <ConfirmDialog
        isOpen={Boolean(noteToDelete)}
        onClose={() => setNoteToDelete(null)}
        onConfirm={() => noteToDelete && deleteNote(noteToDelete.id)}
        title="Delete Note?"
        message={`Are you sure you want to delete "${noteToDelete?.title}"?`}
        confirmLabel="Delete Note"
      />
    </div>
  );
}
