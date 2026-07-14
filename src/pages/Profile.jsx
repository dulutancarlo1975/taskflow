import { useAuth } from '../context/AuthContext';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import PageShell from '../components/ui/PageShell';

export default function Profile() {
  const { user } = useAuth();

  return (
    <PageShell className="page-main--app">
      <section className="content-section" aria-label="Profile overview">
        <div className="profile-card">
          <div className="profile-card__header">
            <div className="profile-avatar">{(user?.name || 'U').slice(0, 1).toUpperCase()}</div>
            <div>
              <h2>{user?.name || 'WorkBuddy User'}</h2>
              <p className="section-hint">{user?.email || 'user@workbuddy.app'}</p>
              <Badge variant="badge-status-pending">{user?.role || 'user'}</Badge>
            </div>
          </div>

          <div className="dashboard-grid">
            <article className="content-panel">
              <h3>Account Information</h3>
              <ul className="info-list">
                <li><strong>Full Name</strong><span>{user?.name || 'Not available'}</span></li>
                <li><strong>Email</strong><span>{user?.email || 'Not available'}</span></li>
                <li><strong>Role</strong><span>{user?.role || 'user'}</span></li>
                <li><strong>Status</strong><span>Active</span></li>
              </ul>
            </article>
            <article className="content-panel">
              <h3>Quick Actions</h3>
              <div className="stack-list">
                <Button variant="primary">Edit profile</Button>
                <Button variant="secondary">Change password</Button>
              </div>
            </article>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
