import { useCallback, useEffect, useState } from 'react';
import PageOverview from '../components/PageOverview';
import TaskCard from '../components/TaskCard';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import FilterGroup from '../components/ui/FilterGroup';
import FormField, { SelectInput, TextArea, TextInput } from '../components/ui/FormField';
import LoadingIndicator from '../components/ui/LoadingIndicator';
import PageShell from '../components/ui/PageShell';
import {
  PRIORITY_VALUES,
  STATUS_VALUES,
  createTask,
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

const emptyForm = {
  title: '',
  description: '',
  priority: 'medium',
  status: 'pending',
  dueDate: '',
  category: 'Personal'
};

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentFilter, setCurrentFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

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

  function handleFormChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function validateForm() {
    if (!form.title.trim()) {
      showError('Title is required. Please enter a task title.');
      return false;
    }
    if (!PRIORITY_VALUES.includes(form.priority)) {
      showError('Priority must be low, medium, or high.');
      return false;
    }
    if (!STATUS_VALUES.includes(form.status)) {
      showError('Status must be pending, in-progress, or done.');
      return false;
    }
    return true;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validateForm()) return;

    const taskObj = {
      title: form.title.trim(),
      description: form.description.trim(),
      priority: form.priority,
      status: form.status,
      dueDate: form.dueDate,
      category: form.category
    };

    try {
      if (editingId !== null) {
        const updated = await updateTaskById(editingId, { ...taskObj, id: editingId }, tasks);
        setTasks(updated);
        setEditingId(null);
        setForm(emptyForm);
      } else {
        const updated = await createTask(taskObj, tasks);
        setTasks(updated);
        setForm(emptyForm);
        if (currentFilter !== 'all' && taskObj.status !== currentFilter) {
          setCurrentFilter('all');
        }
      }
    } catch (err) {
      showError(err.message);
    }
  }

  function handleEdit(task) {
    setEditingId(task.id);
    setForm({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate || '',
      category: task.category || 'Personal'
    });
  }

  function handleCancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
  }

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
    <PageShell className="page-main--app">


      <div className="app-main">
        <section className="form-section ui-section-card" aria-label="Add or edit a task">
          <div className="section-header">
            <h2 id="form-heading">
              {editingId !== null ? 'Edit Transaction' : 'Create Transaction'}
            </h2>
            <p className="section-hint">
              Enter task details. 
            </p>
          </div>
          <Alert variant="error" className="ui-alert--inline">{error}</Alert>
          <div className="form-panel">
            <form id="task-form" onSubmit={handleSubmit} noValidate>
              <FormField id="title" label="Title" required>
                <TextInput
                  type="text"
                  id="title"
                  name="title"
                  required
                  value={form.title}
                  onChange={handleFormChange}
                  placeholder="e.g., Finalize quarterly report"
                />
              </FormField>
              <FormField id="description" label="Description">
                <TextArea
                  id="description"
                  name="description"
                  value={form.description}
                  onChange={handleFormChange}
                  placeholder="Add context, deliverables, or notes (optional)"
                />
              </FormField>
              <div className="form-row">
                <FormField id="priority" label="Priority Level">
                  <SelectInput id="priority" name="priority" value={form.priority} onChange={handleFormChange}>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </SelectInput>
                </FormField>
                <FormField id="status" label="Workflow Stage">
                  <SelectInput id="status" name="status" value={form.status} onChange={handleFormChange}>
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="done">Done</option>
                  </SelectInput>
                </FormField>
              </div>
              <div className="form-row">
                <FormField id="category" label="Category">
                  <SelectInput id="category" name="category" value={form.category} onChange={handleFormChange}>
                    {CATEGORY_OPTIONS.map((category) => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </SelectInput>
                </FormField>
                <FormField id="dueDate" label="Due Date">
                  <TextInput
                    type="date"
                    id="dueDate"
                    name="dueDate"
                    value={form.dueDate}
                    onChange={handleFormChange}
                  />
                </FormField>
              </div>
              <div className="form-actions">
                <Button type="submit" variant="primary">
                  {editingId !== null ? 'Update Task' : 'Add Task'}
                </Button>
                {editingId !== null && (
                  <Button type="button" variant="secondary" onClick={handleCancelEdit}>
                    Cancel Edit
                  </Button>
                )}
              </div>
            </form>
          </div>
        </section>

        <section className="list-section ui-section-card" aria-label="Task list">
          <div className="list-header">
            <h2>Task Registry</h2>
            <p className="section-hint">Manage, filter, and track every transaction.</p>
          </div>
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
        
          {loading && <LoadingIndicator message="Loading tasks…" />}
          {!loading && (
            <ul id="task-list" className="ui-task-list">
              {visibleTasks.length === 0 ? (
                <EmptyState>
                  {currentFilter === 'all' ? (
                    <>
                      <p>No tasks yet.</p>
                      <p>Add a task using the form — it will be saved to the server.</p>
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
                    onEdit={handleEdit}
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
