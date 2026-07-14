import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TaskCard from '../components/TaskCard';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import FilterGroup from '../components/ui/FilterGroup';
import FormField, { SelectInput, TextInput } from '../components/ui/FormField';
import LoadingIndicator from '../components/ui/LoadingIndicator';
import PageShell from '../components/ui/PageShell';
import {
  deleteCompletedTasks,
  deleteTaskById,
  fetchTasks,
  nextStatus,
  updateTaskById
} from '../services/tasks';
import { getTaskStats } from '../services/taskStats';

const FILTER_OPTIONS = [
  { value: 'all', label: 'All Tasks' },
  { value: 'pending', label: 'Pending' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'done', label: 'Done' }
];

const CATEGORY_OPTIONS = ['School', 'Work', 'Personal', 'Projects'];

export default function TaskList() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentFilter, setCurrentFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');

  const showError = useCallback((message) => {
    setError(message);
    setTimeout(() => setError(''), 4000);
  }, []);

  const loadTasks = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchTasks();
      setTasks(data);
    } catch (err) {
      showError(err.message);
    } finally {
      setLoading(false);
    }
  }, [showError]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const visibleTasks = tasks.filter((task) => {
    const matchesStatus = currentFilter === 'all' || task.status === currentFilter;
    const matchesSearch = !search || task.title.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || task.category === categoryFilter;
    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
    const matchesDate = !dateFilter || task.dueDate === dateFilter;
    return matchesStatus && matchesSearch && matchesCategory && matchesPriority && matchesDate;
  });

  const stats = getTaskStats(tasks);
  const doneCount = stats.completed;

  async function handleToggleStatus(task) {
    try {
      const updatedObj = { ...task, status: nextStatus(task.status) };
      const updated = await updateTaskById(task.id, updatedObj, tasks);
      setTasks(updated);
    } catch (err) {
      showError(err.message);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this task from the server?')) return;
    try {
      const updated = await deleteTaskById(id, tasks);
      setTasks(updated);
    } catch (err) {
      showError(err.message);
    }
  }

  async function handleClearCompleted() {
    const doneTasks = tasks.filter((t) => t.status === 'done');
    if (doneTasks.length === 0) {
      showError('No completed tasks to delete.');
      return;
    }
    if (!window.confirm(`Delete ${doneTasks.length} completed task(s) from the server?`)) {
      return;
    }
    try {
      setLoading(true);
      const updated = await deleteCompletedTasks(tasks);
      setTasks(updated);
    } catch (err) {
      showError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function renderTaskCount() {
    const total = tasks.length;
    const visible = visibleTasks.length;
    if (total === 0) return 'No tasks in the database.';
    if (currentFilter === 'all') {
      return `${visible} task${visible === 1 ? '' : 's'} · ${doneCount} completed`;
    }
    return `${visible} of ${total} task${total === 1 ? '' : 's'} shown`;
  }

  return (
    <PageShell className="page-main--app page-main--wide">
      <div className="app-main">
        <section className="list-section ui-section-card" aria-label="Task list">
          <div className="list-header">
            <div>
              <h2>Task Registry</h2>
              <p className="section-hint">Manage, filter, and track every transaction.</p>
            </div>
            <Button variant="primary" onClick={() => navigate('/tasks/create')}>
              Create Task
            </Button>
          </div>
          <Alert variant="error" className="ui-alert--inline">{error}</Alert>
          <div className="list-toolbar">
            <FilterGroup
              label="Filter tasks by status"
              options={FILTER_OPTIONS}
              value={currentFilter}
              onChange={setCurrentFilter}
            />
            <div className="inline-actions" style={{ flexWrap: 'wrap' }}>
              <TextInput value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tasks" />
              <SelectInput value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
                <option value="all">All categories</option>
                {CATEGORY_OPTIONS.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </SelectInput>
              <SelectInput value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
                <option value="all">All priorities</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </SelectInput>
              <TextInput type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
            </div>
            <Button
              variant="clear-done"
              onClick={handleClearCompleted}
              disabled={doneCount === 0}
            >
              Purge Completed
            </Button>
          </div>
          <p className="section-hint" style={{ marginBottom: '1rem' }}>{renderTaskCount()}</p>

          {loading && <LoadingIndicator message="Loading tasks…" />}
          {!loading && (
            <ul id="task-list" className="ui-task-list">
              {visibleTasks.length === 0 ? (
                <EmptyState>
                  {currentFilter === 'all' ? (
                    <>
                      <p>No tasks yet.</p>
                      <p>Create one to get started.</p>
                    </>
                  ) : (
                    <>
                      <p>No tasks in this view.</p>
                      <p>Try another filter or add a new task.</p>
                    </>
                  )}
                </EmptyState>
              ) : (
                visibleTasks.map((task, index) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    index={index}
                    onToggle={handleToggleStatus}
                    onView={(t) => navigate(`/tasks/view/${t.id}`)}
                    onEdit={(taskToEdit) => navigate(`/tasks/create?edit=${taskToEdit.id}`)}
                    onDelete={handleDelete}
                  />
                ))
              )}
            </ul>
          )}
        </section>
      </div>
    </PageShell>
  );
}
