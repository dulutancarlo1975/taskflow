import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import FormField, { SelectInput, TextInput } from '../../components/ui/FormField';
import PageShell from '../../components/ui/PageShell';
import { getUsers, updateUser } from '../../services/auth';

export default function EditUser() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState('user');
  const [error, setError] = useState('');

  useEffect(() => {
    const users = getUsers();
    const editingUser = users.find((item) => String(item.id) === String(id));
    if (!editingUser) {
      setError('User not found.');
      return;
    }
    setUser(editingUser);
    setName(editingUser.name || '');
    setRole(editingUser.role || 'user');
  }, [id]);

  function handleSubmit(event) {
    event.preventDefault();
    if (!user) return;
    if (!name.trim()) {
      setError('Name is required.');
      return;
    }
    updateUser(user.id, { name: name.trim(), role });
    navigate('/admin/users');
  }

  if (error) {
    return (
      <PageShell className="page-main--app">
        <section className="content-section">
          <div className="section-header">
            <h2>Edit User</h2>
            <p className="section-hint">{error}</p>
          </div>
          <div className="form-actions">
            <Button variant="secondary" onClick={() => navigate('/admin/users')}>Back to Users</Button>
          </div>
        </section>
      </PageShell>
    );
  }

  if (!user) {
    return (
      <PageShell className="page-main--app">
        <section className="content-section">
          <div className="section-header">
            <h2>Edit User</h2>
            <p className="section-hint">Loading user details…</p>
          </div>
        </section>
      </PageShell>
    );
  }

  return (
    <PageShell className="page-main--app">
      <section className="content-section" aria-label="Edit user">
        <div className="section-header">
          <div>
            <h2>Edit User</h2>
            <p className="section-hint">Update the user name and role, then save to apply changes.</p>
          </div>
          <div className="inline-actions edit-user-back-action">
            <Button variant="secondary" onClick={() => navigate('/admin/users')}>Back to Users</Button>
          </div>
        </div>

        <div className="form-panel">
          <form onSubmit={handleSubmit} noValidate>
            <FormField id="edit-name" label="Name">
              <TextInput
                id="edit-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="User name"
              />
            </FormField>

            <FormField id="edit-role" label="Role">
              <SelectInput id="edit-role" value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </SelectInput>
            </FormField>

            <div className="form-actions edit-user-form-actions">
              <Button variant="secondary" type="button" onClick={() => navigate('/admin/users')}>Cancel</Button>
              <Button variant="primary" type="submit">Save Changes</Button>
            </div>
          </form>
        </div>
      </section>
    </PageShell>
  );
}
