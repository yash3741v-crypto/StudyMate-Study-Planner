import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowUpDown,
  CheckSquare,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import TaskCard from '../components/TaskCard';
import TaskFormModal from '../components/TaskFormModal';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import { getTodayISO, isUpcoming } from '../utils/dateUtils';

const FILTERS = [
  'All Tasks',
  'Today',
  'Upcoming',
  'Completed',
  'Pending',
  'High Priority',
];

const SORT_OPTIONS = [
  { value: 'dueAsc', label: 'Due Date (Earliest)' },
  { value: 'dueDesc', label: 'Due Date (Latest)' },
  { value: 'priority', label: 'Priority (High → Low)' },
  { value: 'title', label: 'Title (A → Z)' },
  { value: 'newest', label: 'Recently Added' },
];

export default function Tasks() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { tasks, subjects, subjectMap, toggleTaskStatus, deleteTask } = useApp();

  const initialFilter = FILTERS.includes(searchParams.get('filter'))
    ? searchParams.get('filter')
    : 'All Tasks';

  const [activeFilter, setActiveFilter] = useState(initialFilter);
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [sortBy, setSortBy] = useState('dueAsc');
  const [query, setQuery] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);

  useEffect(() => {
    const param = searchParams.get('filter');
    if (param && FILTERS.includes(param)) {
      setActiveFilter(param);
    }
  }, [searchParams]);

  const handleFilterChange = (filter) => {
    setActiveFilter(filter);
    if (filter === 'All Tasks') {
      searchParams.delete('filter');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ filter }, { replace: true });
    }
  };

  const today = getTodayISO();

  const filterCounts = useMemo(() => {
    return {
      'All Tasks': tasks.length,
      Today: tasks.filter((t) => t.dueDate === today).length,
      Upcoming: tasks.filter((t) => t.status !== 'Completed' && isUpcoming(t.dueDate, null)).length,
      Completed: tasks.filter((t) => t.status === 'Completed').length,
      Pending: tasks.filter((t) => t.status !== 'Completed').length,
      'High Priority': tasks.filter((t) => t.priority === 'High' && t.status !== 'Completed').length,
    };
  }, [tasks, today]);

  const filteredTasks = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = tasks.filter((t) => {
      if (activeFilter === 'Today' && t.dueDate !== today) return false;
      if (activeFilter === 'Upcoming' && !(t.status !== 'Completed' && isUpcoming(t.dueDate, null)))
        return false;
      if (activeFilter === 'Completed' && t.status !== 'Completed') return false;
      if (activeFilter === 'Pending' && t.status === 'Completed') return false;
      if (activeFilter === 'High Priority' && !(t.priority === 'High' && t.status !== 'Completed'))
        return false;

      if (subjectFilter !== 'all' && t.subjectId !== subjectFilter) return false;

      if (q) {
        const subName = (subjectMap[t.subjectId]?.name || '').toLowerCase();
        return (
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          subName.includes(q)
        );
      }
      return true;
    });

    const priorityRank = { High: 0, Medium: 1, Low: 2 };
    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'dueAsc':
          return (a.dueDate || '9999-99-99').localeCompare(b.dueDate || '9999-99-99');
        case 'dueDesc':
          return (b.dueDate || '0000-00-00').localeCompare(a.dueDate || '0000-00-00');
        case 'priority':
          return (priorityRank[a.priority] ?? 1) - (priorityRank[b.priority] ?? 1);
        case 'title':
          return a.title.localeCompare(b.title);
        case 'newest':
          return (b.createdAt || '').localeCompare(a.createdAt || '');
        default:
          return 0;
      }
    });
  }, [tasks, activeFilter, subjectFilter, sortBy, query, subjectMap, today]);

  const openAddModal = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            My Tasks
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Manage assignments, exam prep, and daily study goals in one place.
          </p>
        </div>
        <button type="button" onClick={openAddModal} className="btn-primary shrink-0">
          <Plus className="w-4 h-4" />
          Add New Task
        </button>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((filter) => {
          const active = activeFilter === filter;
          return (
            <button
              key={filter}
              type="button"
              onClick={() => handleFilterChange(filter)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-150 ${
                active
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm shadow-indigo-500/25'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-500/40'
              }`}
            >
              <span>{filter}</span>
              <span
                className={`px-1.5 py-0.5 rounded-md text-[11px] font-bold ${
                  active
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                }`}
              >
                {filterCounts[filter]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search, Subject Filter, Sort Bar */}
      <div className="card p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tasks by title, description, or subject..."
            className="input-field pl-10 pr-9"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              aria-label="Clear task search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          className="input-field md:w-56"
          aria-label="Filter by subject"
        >
          <option value="all">All Subjects</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>

        <div className="relative md:w-56">
          <ArrowUpDown className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="input-field pl-10"
            aria-label="Sort tasks"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Task List */}
      {filteredTasks.length === 0 ? (
        <EmptyState
          icon={CheckSquare}
          title={tasks.length === 0 ? 'No tasks yet' : 'No matching tasks found'}
          description={
            tasks.length === 0
              ? 'Create your first assignment, revision goal, or exam task to start tracking progress.'
              : 'Try adjusting your search query or switching filters to see other tasks.'
          }
          actionLabel={tasks.length === 0 ? 'Create First Task' : 'Reset Filters'}
          onAction={() => {
            if (tasks.length === 0) {
              openAddModal();
            } else {
              handleFilterChange('All Tasks');
              setSubjectFilter('all');
              setQuery('');
            }
          }}
        />
      ) : (
        <div className="space-y-3">
          {filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              subject={subjectMap[task.subjectId]}
              onToggleComplete={toggleTaskStatus}
              onEdit={openEditModal}
              onDelete={(t) => setTaskToDelete(t)}
            />
          ))}
        </div>
      )}

      {/* Task Add/Edit Modal */}
      <TaskFormModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTask(null);
        }}
        editingTask={editingTask}
      />

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(taskToDelete)}
        onClose={() => setTaskToDelete(null)}
        onConfirm={() => taskToDelete && deleteTask(taskToDelete.id)}
        title="Delete Task?"
        message={`Are you sure you want to permanently delete "${taskToDelete?.title}"? This action cannot be undone.`}
        confirmLabel="Delete Task"
      />
    </div>
  );
}
