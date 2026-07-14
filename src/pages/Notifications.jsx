import { useEffect, useMemo, useState } from 'react';
import Badge from '../components/ui/Badge';
import LoadingIndicator from '../components/ui/LoadingIndicator';
import PageShell from '../components/ui/PageShell';
import { fetchTasks } from '../services/tasks';

export default function Notifications() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await fetchTasks();
        setTasks(data);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  const notifications = useMemo(() => {
    return tasks.map((task) => {
      const isDone = task.status === 'done';
      const title = isDone
        ? `Completed task update: ${task.title}`
        : task.dueDate
          ? `Your task '${task.title}' is due ${task.dueDate}.`
          : `Task update: ${task.title}`;

      return {
        id: task.id,
        title,
        detail: `${task.category || 'General'} • ${task.priority} priority`,
        badge: isDone ? 'badge-status-done' : 'badge-status-pending'
      };
    });
  }, [tasks]);

  return (
    <PageShell className="page-main--app">
      <section className="content-section" aria-label="Notifications">
        <div className="section-header">
          <div>
            <h2>Notifications</h2>
            <p className="section-hint">Stay on top of reminders, completed tasks, and time-sensitive updates.</p>
          </div>
        </div>

        {loading ? (
          <LoadingIndicator message="Loading notifications..." />
        ) : (
          <div className="stack-list">
            {notifications.length === 0 ? (
              <div className="content-panel">
                <p className="section-hint">No new notifications right now.</p>
              </div>
            ) : (
              notifications.map((item) => (
                <article key={item.id} className="notification-card">
                  <div className="notification-card__header">
                    <h3>{item.title}</h3>
                    <Badge variant={item.badge}>{item.badge.includes('done') ? 'Completed' : 'Reminder'}</Badge>
                  </div>
                  <p className="section-hint">{item.detail}</p>
                </article>
              ))
            )}
          </div>
        )}
      </section>
    </PageShell>
  );
}
