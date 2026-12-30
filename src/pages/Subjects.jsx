import React, { useMemo, useState } from 'react';
import { AlertTriangle, BookOpen, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import SubjectCard from '../components/SubjectCard';
import SubjectFormModal from '../components/SubjectFormModal';
import Modal from '../components/Modal';
import EmptyState from '../components/EmptyState';

export default function Subjects() {
  const { subjects, subjectStats, tasks, studySessions, timetable, deleteSubject } = useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);

  // Smart delete handling for linked tasks / sessions / timetable slots
  const [subjectToDelete, setSubjectToDelete] = useState(null);
  const [deleteMode, setDeleteMode] = useState('reassign');
  const [reassignToId, setReassignToId] = useState('');

  const linkedCounts = useMemo(() => {
    if (!subjectToDelete) return { tasks: 0, sessions: 0, timetable: 0, total: 0 };
    const t = tasks.filter((x) => x.subjectId === subjectToDelete.id).length;
    const s = studySessions.filter((x) => x.subjectId === subjectToDelete.id).length;
    const tt = timetable.filter((x) => x.subjectId === subjectToDelete.id).length;
    return { tasks: t, sessions: s, timetable: tt, total: t + s + tt };
  }, [subjectToDelete, tasks, studySessions, timetable]);

  const otherSubjects = useMemo(
    () => subjects.filter((s) => s.id !== subjectToDelete?.id),
    [subjects, subjectToDelete]
  );

  const openAdd = () => {
    setEditingSubject(null);
    setModalOpen(true);
  };

  const openEdit = (sub) => {
    setEditingSubject(sub);
    setModalOpen(true);
  };

  const openDelete = (sub) => {
    setSubjectToDelete(sub);
    setDeleteMode('reassign');
    setReassignToId('');
  };

  const confirmDelete = () => {
    if (!subjectToDelete) return;
    deleteSubject(subjectToDelete.id, {
      mode: linkedCounts.total === 0 ? 'cascade' : deleteMode,
      reassignToId,
    });
    setSubjectToDelete(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Subjects
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Organize your courses, set study hour targets, and monitor progress calculated from real activity.
          </p>
        </div>
        <button type="button" onClick={openAdd} className="btn-primary shrink-0">
          <Plus className="w-4 h-4" />
          Add Subject
        </button>
      </div>

      {/* Subject Grid */}
      {subjectStats.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No subjects yet"
          description="Add your college courses or certification topics to organize tasks, study sessions, and timetable entries."
          actionLabel="Add First Subject"
          onAction={openAdd}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {subjectStats.map((sub) => (
            <SubjectCard
              key={sub.id}
              subject={sub}
              onEdit={openEdit}
              onDelete={openDelete}
            />
          ))}
        </div>
      )}

      {/* Add/Edit Subject Modal */}
      <SubjectFormModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingSubject(null);
        }}
        editingSubject={editingSubject}
      />

      {/* Smart Delete Subject Modal */}
      <Modal
        isOpen={Boolean(subjectToDelete)}
        onClose={() => setSubjectToDelete(null)}
        title={`Delete "${subjectToDelete?.name || ''}"?`}
        size="md"
      >
        {linkedCounts.total === 0 ? (
          <div className="space-y-5">
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              This subject has no linked tasks, study sessions, or timetable entries. Deleting it will remove it permanently.
            </p>
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setSubjectToDelete(null)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button type="button" onClick={confirmDelete} className="btn-danger">
                Delete Subject
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30">
              <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div className="text-sm text-amber-900 dark:text-amber-200">
                <p className="font-bold">Linked items detected</p>
                <p className="mt-1">
                  This subject is connected to{' '}
                  <strong>{linkedCounts.tasks}</strong> task(s),{' '}
                  <strong>{linkedCounts.sessions}</strong> study session(s), and{' '}
                  <strong>{linkedCounts.timetable}</strong> timetable slot(s). Choose what should happen to them:
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <label
                className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                  deleteMode === 'reassign'
                    ? 'border-indigo-500 bg-indigo-50/60 dark:bg-indigo-500/10'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <input
                  type="radio"
                  name="deleteMode"
                  value="reassign"
                  checked={deleteMode === 'reassign'}
                  onChange={() => setDeleteMode('reassign')}
                  className="mt-1"
                />
                <div className="flex-1 space-y-2">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    Keep items & reassign them
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Move linked tasks, sessions, and timetable entries to another subject (or mark as General / Unassigned).
                  </p>
                  {deleteMode === 'reassign' && (
                    <select
                      value={reassignToId}
                      onChange={(e) => setReassignToId(e.target.value)}
                      className="input-field py-2 text-xs"
                    >
                      <option value="">General / Unassigned</option>
                      {otherSubjects.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </label>

              <label
                className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                  deleteMode === 'cascade'
                    ? 'border-rose-500 bg-rose-50/60 dark:bg-rose-500/10'
                    : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <input
                  type="radio"
                  name="deleteMode"
                  value="cascade"
                  checked={deleteMode === 'cascade'}
                  onChange={() => setDeleteMode('cascade')}
                  className="mt-1"
                />
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    Delete subject and all linked items
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Permanently removes this subject along with its {linkedCounts.total} linked record(s).
                  </p>
                </div>
              </label>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setSubjectToDelete(null)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className={deleteMode === 'cascade' ? 'btn-danger' : 'btn-primary'}
              >
                {deleteMode === 'cascade' ? 'Delete Everything' : 'Delete & Reassign'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
