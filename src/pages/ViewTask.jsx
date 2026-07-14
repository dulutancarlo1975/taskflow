import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import PageShell from '../components/ui/PageShell';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import TaskCard from '../components/TaskCard';
import LoadingIndicator from '../components/ui/LoadingIndicator';
import FilterGroup from '../components/ui/FilterGroup';
import FormField, { SelectInput, TextInput } from '../components/ui/FormField';
import {
  fetchTasks,
  updateTaskById,
  deleteTaskById,
  nextStatus
} from '../services/tasks';

export default function ViewTask() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        setLoading(true);
        const data = await fetchTasks();
        if (!active) return;
        setTasks(data);
      } catch (err) {
        if (!active) return;
        setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; };
  }, []);

  async function handleToggleStatus(task) {
    try {
      const updated = await updateTaskById(task.id, { ...task, status: nextStatus(task.status) }, tasks);
      setTasks(updated);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(idToDelete) {
    if (!window.confirm('Delete this task from the server?')) return;
    try {
      const updated = await deleteTaskById(idToDelete, tasks);
      setTasks(updated);
    } catch (err) {
      setError(err.message);
    }
  }

  const selected = id ? tasks.find((t) => String(t.id) === String(id)) : null;
  const [currentFilter, setCurrentFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');

  const FILTER_OPTIONS = [
    { value: 'all', label: 'All Tasks' },
    { value: 'pending', label: 'Pending' },
    { value: 'in-progress', label: 'In Progress' },
    { value: 'done', label: 'Done' }
  ];

  const CATEGORY_OPTIONS = ['School', 'Work', 'Personal', 'Projects'];

  const visibleTasks = tasks.filter((task) => {
    const matchesStatus = currentFilter === 'all' || task.status === currentFilter;
    const matchesSearch = !search || task.title.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || task.category === categoryFilter;
    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
    const matchesDate = !dateFilter || task.dueDate === dateFilter;
    return matchesStatus && matchesSearch && matchesCategory && matchesPriority && matchesDate;
  });

  if (loading) return <PageShell className="page-main--app"><div className="app-main"><LoadingIndicator message="Loading tasks…" /></div></PageShell>;

  return (
    <PageShell className="page-main--app page-main--wide">
      <div className="app-main">
        <section className="list-section ui-section-card">
          <div className="list-header">
            <div>
              <h2>{selected ? 'View Task' : 'View Tasks'}</h2>
              <p className="section-hint">{selected ? 'Task details and actions.' : 'Browse all tasks and open one to view details.'}</p>
            </div>
            <div>
              {selected && <Button variant="primary" onClick={() => navigate(`/tasks/create?edit=${selected.id}`)}>Edit Task</Button>}
              {!selected && <Button variant="primary" onClick={() => navigate('/tasks/create')}>Create Task</Button>}
            </div>
          </div>

          <div style={{ padding: '24px' }}>
            {error && <p className="section-hint" style={{ color: 'var(--danger)' }}>{error}</p>}

            {!selected && (
              <>
                <div className="list-toolbar list-toolbar--task-browser">
                  <FilterGroup
                    label="Filter tasks by status"
                    options={FILTER_OPTIONS}
                    value={currentFilter}
                    onChange={setCurrentFilter}
                  />
                  <div className="inline-actions">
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
                </div>

                <p className="section-hint" style={{ marginBottom: '1rem' }}>{visibleTasks.length} tasks</p>

                <ul id="task-list" className="ui-task-list">
                  {visibleTasks.length === 0 ? (
                    <p className="section-hint">No tasks available.</p>
                  ) : (
                    visibleTasks.map((task, idx) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        index={idx}
                        onToggle={handleToggleStatus}
                        onView={(t) => navigate(`/tasks/view/${t.id}`)}
                        onEdit={(t) => navigate(`/tasks/create?edit=${t.id}`)}
                        onDelete={handleDelete}
                      />
                    ))
                  )}
                </ul>
              </>
            )}

            {selected && (
              <article className="task-card ui-task-card" style={{ padding: '20px' }}>
                <div className="task-card-header">
                  <h3 className="task-card-title">{selected.title}</h3>
                  <span className="task-id">#{selected.id}</span>
                </div>
                {selected.description && <p className="task-card-description">{selected.description}</p>}
                <div className="task-meta">
                  <Badge variant="priority">{selected.priority}</Badge>
                  <Badge variant={`badge-status-${selected.status}`}>{selected.status}</Badge>
                  <Badge variant="badge-status-pending">{selected.category}</Badge>
                  {selected.dueDate && <span className="task-due">Due: {selected.dueDate}</span>}
                </div>
              </article>
            )}
          </div>
        </section>
      </div>
    </PageShell>
  );
}
