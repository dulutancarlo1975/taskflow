import PageShell from '../../components/ui/PageShell';
import Button from '../../components/ui/Button';
import FormField, { TextInput } from '../../components/ui/FormField';

export default function Settings() {
  return (
    <PageShell className="page-main--app">
      <section className="content-section" aria-label="Admin settings">
        <div className="section-header">
          <div>
            <h2>System Settings</h2>
            <p className="section-hint">Adjust high-level settings, categories, and application preferences.</p>
          </div>
        </div>

        <div className="dashboard-grid">
          <article className="content-panel">
            <h3>Task Categories</h3>
            <div className="stack-list">
              {['School', 'Work', 'Personal', 'Projects'].map((category) => (
                <div key={category} className="notification-card">
                  <p className="notification-title">{category}</p>
                  <p className="section-hint">Available category for task organization.</p>
                </div>
              ))}
            </div>
          </article>
          <article className="content-panel">
            <h3>Application Preferences</h3>
            <FormField id="system-name" label="System Name">
              <TextInput id="system-name" value="WorkBuddy" />
            </FormField>
            <FormField id="default-role" label="Default Role">
              <TextInput id="default-role" value="User" />
            </FormField>
            <Button variant="primary">Save settings</Button>
          </article>
        </div>
      </section>
    </PageShell>
  );
}
