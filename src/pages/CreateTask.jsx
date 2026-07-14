import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import FormField, { SelectInput, TextArea, TextInput } from '../components/ui/FormField';
import PageShell from '../components/ui/PageShell';
import { generateTaskDraft } from '../services/ai';
import {
  PRIORITY_VALUES,
  STATUS_VALUES,
  createTask,
  fetchTasks,
  updateTaskById
} from '../services/tasks';

const CATEGORY_OPTIONS = ['School', 'Work', 'Personal', 'Projects'];

const emptyForm = {
  title: '',
  description: '',
  priority: 'medium',
  status: 'pending',
  dueDate: '',
  category: 'Personal'
};

export default function CreateTask() {
  const location = useLocation();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const showError = useCallback((message) => {
    setError(message);
    setTimeout(() => setError(''), 4000);
  }, []);

  useEffect(() => {
    let active = true;

    async function loadTasks() {
      try {
        const data = await fetchTasks();
        if (!active) return;
        setTasks(data);

        const params = new URLSearchParams(location.search);
        const editId = params.get('edit');
        if (!editId) return;

        const taskToEdit = data.find((task) => String(task.id) === String(editId));
        if (!taskToEdit) {
          showError('Task not found.');
          return;
        }

        setEditingId(taskToEdit.id);
        setForm({
          title: taskToEdit.title,
          description: taskToEdit.description || '',
          priority: taskToEdit.priority,
          status: taskToEdit.status,
          dueDate: taskToEdit.dueDate || '',
          category: taskToEdit.category || 'Personal'
        });
      } catch (err) {
        if (!active) return;
        showError(err.message);
      }
    }

    loadTasks();
    return () => {
      active = false;
    };
  }, [location.search, showError]);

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

  async function handleGenerateDraft() {
    if (!aiPrompt.trim()) {
      showError('Describe the task you want the assistant to create.');
      return;
    }

    try {
      setAiLoading(true);
      const draft = await generateTaskDraft(aiPrompt);
      setForm((previous) => ({
        ...previous,
        title: draft.title || previous.title,
        description: draft.description || previous.description,
        priority: PRIORITY_VALUES.includes(draft.priority) ? draft.priority : previous.priority,
        category: CATEGORY_OPTIONS.includes(draft.category) ? draft.category : previous.category,
        dueDate: /^\d{4}-\d{2}-\d{2}$/.test(draft.dueDate || '') ? draft.dueDate : previous.dueDate
      }));
    } catch (err) {
      showError(err.message);
    } finally {
      setAiLoading(false);
    }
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
      setSubmitting(true);
      if (editingId !== null) {
        await updateTaskById(editingId, { ...taskObj, id: editingId }, tasks);
      } else {
        await createTask(taskObj, tasks);
      }
      navigate('/tasks');
    } catch (err) {
      showError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PageShell className="page-main--app page-main--wide">
      <div className="app-main">
        <section className="form-section ui-section-card" aria-label="Create or edit a task">
          <div className="section-header">
            <div>
              <h2>{editingId !== null ? 'Edit Task' : 'Create Task'}</h2>
              <p className="section-hint">
                {editingId !== null ? 'Update details for this task.' : 'Capture a new task and keep your plan moving.'}
              </p>
            </div>
          </div>
          <Alert variant="error" className="ui-alert--inline">{error}</Alert>
          <div className="form-panel">
            <section className="ai-task-assistant" aria-labelledby="ai-task-assistant-title">
              <div className="ai-task-assistant__heading">
                <div>
                  <p className="ai-task-assistant__eyebrow">AI Assistant</p>
                  <h3 id="ai-task-assistant-title">Create a task from a short request</h3>
                </div>
              </div>
              <p className="ai-task-assistant__hint">Example: “Prepare the presentation for Friday and make it high priority.”</p>
              <TextArea
                id="ai-task-prompt"
                value={aiPrompt}
                onChange={(event) => setAiPrompt(event.target.value)}
                placeholder="Describe the task you want to create…"
                aria-label="Describe a task for the AI assistant"
              />
              <div className="ai-task-assistant__actions">
                <Button type="button" variant="secondary" onClick={handleGenerateDraft} disabled={aiLoading}>
                  {aiLoading ? 'Preparing free AI…' : 'Generate Task Draft'}
                </Button>
              </div>
            </section>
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
                <Button type="submit" variant="primary" disabled={submitting}>
                  {submitting ? 'Saving…' : editingId !== null ? 'Update Task' : 'Add Task'}
                </Button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </PageShell>
  );
}
