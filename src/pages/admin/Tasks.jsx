import { useEffect, useState } from 'react';
import Badge from '../../components/ui/Badge';
import PageShell from '../../components/ui/PageShell';
import { fetchTasks, formatStatusLabel, statusBadgeClass } from '../../services/tasks';

export default function AdminTasks() {
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    async function load() {
      const taskData = await fetchTasks();
      setTasks(taskData);
    }

    load();
  }, []);

  return (
    <PageShell className="page-main--app">
      <section className="content-section" aria-label="Admin task monitor">
        <div className="section-header">
          <div>
            <h2>Task Monitoring</h2>
            <p className="section-hint">Review current progress and priority across the platform.</p>
          </div>
        </div>

        <div className="stack-list">
          {tasks.map((task) => (
            <article key={task.id} className="content-panel user-row">
              <div>
                <h3>{task.title}</h3>
              </div>
              <div className="inline-actions">
                <Badge variant="priority">{task.priority}</Badge>
                <Badge variant={statusBadgeClass(task.status)}>{formatStatusLabel(task.status)}</Badge>
              </div>
            </article>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
