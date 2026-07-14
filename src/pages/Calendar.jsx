import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/ui/Badge';
import LoadingIndicator from '../components/ui/LoadingIndicator';
import PageShell from '../components/ui/PageShell';
import { fetchTasks, formatStatusLabel, statusBadgeClass } from '../services/tasks';

const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function formatDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function buildMonthGrid(date) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const days = [];

  for (let i = 0; i < firstDay.getDay(); i += 1) {
    days.push(null);
  }

  for (let day = 1; day <= lastDay.getDate(); day += 1) {
    days.push(new Date(year, month, day));
  }

  return days;
}

export default function Calendar() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(() => formatDateKey(new Date()));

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

  const upcomingTasks = useMemo(() => {
    return [...tasks]
      .filter((task) => task.dueDate)
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 6);
  }, [tasks]);

  const monthGrid = useMemo(() => buildMonthGrid(activeDate), [activeDate]);
  const selectedTasks = useMemo(() => {
    return tasks.filter((task) => task.dueDate === selectedDate);
  }, [selectedDate, tasks]);
  // Map priority to a small dot color for month view indicators
  function getDotColorForTask(task) {
    if (!task) return '#fb923c';
    const pr = (task.priority || '').toLowerCase();
    if (pr === 'high') return '#dc2626';
    if (pr === 'medium') return '#f97316';
    if (pr === 'low') return '#94a3b8';
    return '#fb923c';
  }

  return (
    <PageShell className="page-main--app">
      <section className="content-section" aria-label="Calendar overview">
        <div className="section-header calendar-page-header">
          <div>
            <h2>Calendar</h2>
            <p className="section-hint">Track deadlines, review upcoming work, and monitor your monthly schedule.</p>
          </div>
        </div>

        {loading ? (
          <LoadingIndicator message="Loading calendar..." />
        ) : (
          <>
            <div className="dashboard-grid">
              <article className="content-panel">
                <div className="section-header calendar-panel-header">
                  <h3>Monthly View</h3>
                  <p className="section-hint">Tasks tied to deadlines appear directly on the schedule.</p>
                </div>

                <div className="calendar-grid">
                  {weekDays.map((day) => (
                    <div key={day} className="calendar-day-label">
                      {day}
                    </div>
                  ))}
                  {monthGrid.map((day, index) => {
                      const dateKey = day ? formatDateKey(day) : `empty-${index}`;
                      const dayTasks = day ? tasks.filter((task) => task.dueDate === dateKey) : [];
                      const isSelected = day && dateKey === selectedDate;
                      return (
                        <button
                          key={dateKey}
                          type="button"
                          className={`calendar-cell${day ? '' : ' is-empty'}${isSelected ? ' is-selected' : ''}`}
                          onClick={() => day && setSelectedDate(dateKey)}
                          disabled={!day}
                        >
                          {day && <strong>{day.getDate()}</strong>}
                          {dayTasks.length > 0 && (
                            <div className="calendar-task-dots">
                              {dayTasks.slice(0, 4).map((task) => (
                                <span
                                  key={task.id}
                                  className="calendar-task-dot"
                                  title={task.title}
                                  style={{ background: getDotColorForTask(task) }}
                                />
                              ))}
                              {dayTasks.length > 4 && (
                                <span className="calendar-task-more">+{dayTasks.length - 4}</span>
                              )}
                            </div>
                          )}
                        </button>
                      );
                    })}
                </div>
              </article>

              <article className="content-panel">
                <div className="section-header calendar-panel-header">
                  <h3>{selectedDate ? 'Tasks for Selected Day' : 'Upcoming Deadlines'}</h3>
                  <p className="section-hint">
                    {selectedDate
                      ? `Showing tasks scheduled for ${new Date(`${selectedDate}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`
                      : `A quick view of the next tasks due for ${user?.name || 'your team'}.`}
                  </p>
                </div>
                <div className="stack-list">
                  {selectedTasks.length === 0 ? (
                    <p className="section-hint">No tasks scheduled for this day.</p>
                  ) : (
                    selectedTasks.map((task) => (
                      <div key={task.id} className="task-card ui-task-card">
                        <div className="task-card-header">
                          <h4>{task.title}</h4>
                          <Badge variant={statusBadgeClass(task.status)}>{formatStatusLabel(task.status)}</Badge>
                        </div>
                        <p className="section-hint">{task.category || 'General'} • {task.priority}</p>
                      </div>
                    ))
                  )}
                </div>
              </article>
            </div>
            <div className="dashboard-bottom">
              <article className="content-panel upcoming-deadlines-panel dashboard-recent">
                <div className="section-header calendar-panel-header">
                  <h3>Upcoming Deadlines</h3>
                </div>
                {upcomingTasks.length === 0 ? (
                  <p className="section-hint">No deadlines detected yet.</p>
                ) : (
                  <ul className="recent-task-list">
                    {upcomingTasks.map((task) => (
                      <li key={task.id} className="recent-task-item">
                        <div className="recent-task-item__main">
                          <h3 className="recent-task-item__title">{task.title}</h3>
                          {task.description && (
                            <p className="recent-task-item__desc">{task.description}</p>
                          )}
                        </div>
                        <div className="recent-task-item__meta">
                          <Badge variant="priority">{task.priority}</Badge>
                          <Badge variant={statusBadgeClass(task.status)}>
                            {formatStatusLabel(task.status)}
                          </Badge>
                          {task.dueDate && <span className="task-due">Due: {task.dueDate}</span>}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            </div>
          </>
        )}
      </section>
    </PageShell>
  );
}
