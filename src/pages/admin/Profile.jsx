import { useAuth } from '../../context/AuthContext';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import PageShell from '../../components/ui/PageShell';

export default function AdminProfile() {
  const { user } = useAuth();

  return (
    <PageShell className="page-main--app">
      <section className="content-section" aria-label="Admin profile">
        <div className="profile-card">
          <div className="profile-card__header">
            <div className="profile-avatar">{(user?.name || 'A').slice(0, 1).toUpperCase()}</div>
            <div>
              <h2>{user?.name || 'Administrator'}</h2>
              <p className="section-hint">{user?.email || 'admin@workbuddy.app'}</p>
              <Badge variant="badge-status-done">admin</Badge>
            </div>
          </div>

          <div className="dashboard-grid">
            <article className="content-panel">
              <h3>Administrator Account</h3>
              <ul className="info-list">
                <li><strong>Name</strong><span>{user?.name || 'Administrator'}</span></li>
                <li><strong>Email</strong><span>{user?.email || 'admin@workbuddy.app'}</span></li>
                <li><strong>Role</strong><span>Admin</span></li>
              </ul>
            </article>
            <article className="content-panel">
              <h3>Security Actions</h3>
              <div className="stack-list">
                <Button variant="primary">Change password</Button>
                <Button variant="secondary">Update account settings</Button>
              </div>
            </article>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
