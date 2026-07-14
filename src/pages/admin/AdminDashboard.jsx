import { useEffect, useMemo, useState } from 'react';
import PageShell from '../../components/ui/PageShell';
import StatCard from '../../components/ui/StatCard';
import { fetchTasks } from '../../services/tasks';
import { getTaskStats } from '../../services/taskStats';
import { getUsers } from '../../services/auth';

export default function AdminDashboard() {
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [taskData, userData] = await Promise.all([fetchTasks(), Promise.resolve(getUsers())]);
        setTasks(taskData);
        setUsers(userData);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  const stats = useMemo(() => {
    const taskStats = getTaskStats(tasks);
    return {
      users: users.length,
      activeUsers: users.filter((user) => user.status !== 'inactive').length,
      totalTasks: taskStats.total,
      completed: taskStats.completed,
      pending: taskStats.pending,
      completionRate: taskStats.total ? Math.round((taskStats.completed / taskStats.total) * 100) : 0
    };
  }, [tasks, users]);

  return (
    <PageShell className="page-main--app">
      <section className="content-section" aria-label="Admin dashboard overview">
        <div className="section-header">
          <div>
            <h2>Admin Dashboard</h2>
            <p className="section-hint">Monitor system health, user activity, and productivity at a glance.</p>
          </div>
        </div>

        {!loading && (
          <>
            <section className="dashboard-stats" aria-label="Admin statistics">
              <StatCard label="Total Users" value={stats.users} variant="total" />
              <StatCard label="Active Users" value={stats.activeUsers} variant="completed" />
              <StatCard label="Total Tasks" value={stats.totalTasks} variant="pending" />
              <StatCard label="Completed" value={stats.completed} variant="in-progress" />
              <StatCard label="Pending" value={stats.pending} variant="default" />
            </section>

            <div className="dashboard-grid">
              <article className="content-panel">
                <h3>System Activity</h3>
                <div className="chart-list">
                  <div className="chart-row"><span>Users</span><div className="chart-bar"><div style={{ width: `${Math.min(stats.users, 100)}%` }} /></div></div>
                  <div className="chart-row"><span>Tasks</span><div className="chart-bar"><div style={{ width: `${Math.min(stats.totalTasks, 100)}%` }} /></div></div>
                  <div className="chart-row"><span>Completion</span><div className="chart-bar"><div style={{ width: `${stats.completionRate}%` }} /></div></div>
                </div>
              </article>
              <article className="content-panel">
                <h3>Productivity Overview</h3>
                <p className="section-hint">The team is completing {stats.completionRate}% of tracked tasks.</p>
                <ul className="info-list">
                  <li><strong>Active users</strong><span>{stats.activeUsers}</span></li>
                  <li><strong>Pending tasks</strong><span>{stats.pending}</span></li>
                  <li><strong>Completed tasks</strong><span>{stats.completed}</span></li>
                </ul>
              </article>
            </div>
          </>
        )}
      </section>
    </PageShell>
  );
}
