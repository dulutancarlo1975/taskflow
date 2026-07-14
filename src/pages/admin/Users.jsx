import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import FormField, { SelectInput, TextInput } from '../../components/ui/FormField';
import PageShell from '../../components/ui/PageShell';
import { deleteUserById, getUsers, updateUserStatus } from '../../services/auth';

export default function Users() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    setUsers(getUsers());
  }, []);

  const visibleUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch = `${user.name} ${user.email}`.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [search, statusFilter, users]);

  function refreshUsers() {
    setUsers(getUsers());
  }

  function toggleStatus(user) {
    const nextStatus = user.status === 'inactive' ? 'active' : 'inactive';
    updateUserStatus(user.id, nextStatus);
    refreshUsers();
  }

  function editUser(user) {
    navigate(`/admin/users/edit/${user.id}`);
  }

  function removeUser(user) {
    if (!window.confirm(`Remove ${user.name} from the system?`)) return;
    deleteUserById(user.id);
    refreshUsers();
  }

  return (
    <PageShell className="page-main--app">
      <section className="content-section no-top-gap" aria-label="User management">
        <div className="section-header">
          <div>
            <h2>User Management</h2>
            <p className="section-hint">Manage registered accounts, control access, and monitor account activity.</p>
          </div>
        </div>

        <div className="list-toolbar list-toolbar--users">
          <FormField id="search-users" label="Search users">
            <TextInput id="search-users" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email" />
          </FormField>
          <select className="ui-select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        <div className="stack-list">
          {visibleUsers.map((user) => (
            <article key={user.id} className="content-panel user-row">
              <div>
                <h3>{user.name}</h3>
                <p className="section-hint">{user.email}</p>
                <div className="inline-actions">
                  <Badge variant={user.role === 'admin' ? 'badge-status-done' : 'badge-status-pending'}>{user.role}</Badge>
                  <Badge variant={user.status === 'inactive' ? 'badge-status-pending' : 'badge-status-done'}>{user.status}</Badge>
                </div>
              </div>
              <div className="inline-actions user-row-actions">
                <Button variant="secondary" onClick={() => editUser(user)}>Edit User</Button>
                <Button variant="secondary" onClick={() => toggleStatus(user)}>{user.status === 'inactive' ? 'Activate' : 'Disable'}</Button>
                <Button variant="delete" onClick={() => removeUser(user)}>Delete</Button>
              </div>
            </article>
          ))}
        </div>
      </section>

    </PageShell>
  );
}
