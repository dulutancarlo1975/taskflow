import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Button from './ui/Button';

const navLinkClass = ({ isActive }) => (isActive ? 'is-active' : undefined);

export default function AuthenticatedLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  function closeMobile() {
    setMobileOpen(false);
  }

  const isAdmin = user?.role === 'admin';
  const navItems = isAdmin
    ? [
        { to: '/admin/dashboard', label: 'Dashboard', icon: 'home' },
        { to: '/admin/users', label: 'Users', icon: 'users' },
        { to: '/admin/tasks', label: 'Tasks', icon: 'clipboard' }
      ]
    : [
        { to: '/dashboard', label: 'Dashboard', icon: 'home' },
        { to: '/tasks/create', label: 'Create Task', icon: 'create' },
        { to: '/tasks/view', label: 'View Tasks', icon: 'clipboard' },
        { to: '/calendar', label: 'Calendar', icon: 'calendar' }
      ];

  function renderNavIcon(name) {
    switch (name) {
      case 'home':
        return (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 11.5 12 3l9 8.5v8.5a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-8.5Z" fill="currentColor" />
          </svg>
        );
      case 'clipboard':
        return (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7 3h10a2 2 0 0 1 2 2v2h-2V5H7v14h10v-2h2v2a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm3 0h4v2h-4V3Zm-1 5h8v2H9V8Zm0 4h8v2H9v-2Z" fill="currentColor" />
          </svg>
        );
      case 'create':
        return (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm5 4a1 1 0 0 0-1 1v3H8a1 1 0 1 0 0 2h3v3a1 1 0 1 0 2 0v-3h3a1 1 0 1 0 0-2h-3V8a1 1 0 0 0-1-1Z" fill="currentColor" />
          </svg>
        );
      case 'calendar':
        return (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 4h1V2h2v2h6V2h2v2h1a2 2 0 0 1 2 2v2H4V6a2 2 0 0 1 2-2Zm-2 7h16v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-9Zm2-4h12v2H6V7Z" fill="currentColor" />
          </svg>
        );
      case 'users':
        return (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Zm6 1a5 5 0 0 1 5 5v1h-4v-1a1 1 0 0 0-1-1h-8a1 1 0 0 0-1 1v1H1v-1a5 5 0 0 1 5-5h11Z" fill="currentColor" />
          </svg>
        );
      default:
        return null;
    }
  }

  return (
    <div className={`app-shell${isAdmin ? ' app-shell--admin' : ''}`}>
      {mobileOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close navigation menu"
          onClick={closeMobile}
        />
      )}

      <aside
        className={`app-sidebar${mobileOpen ? ' is-open' : ''}`}
        aria-label="Application navigation"
        id="app-sidebar"
      >
        <div className="sidebar-top">
          <Link to={isAdmin ? '/admin/dashboard' : '/dashboard'} className="sidebar-brand" onClick={closeMobile}>
            <img
              src={`${import.meta.env.BASE_URL}images/logo2.jpg`}
              alt="WorkBuddy logo"
              className="logo-img sidebar-logo"
              width="48"
              height="48"
            />
            <div>
              <h1 className="sidebar-title">WorkBuddy</h1>
            </div>
          </Link>

          <nav className="sidebar-nav" aria-label="Primary navigation">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/dashboard' || item.to === '/admin/dashboard'}
                className={navLinkClass}
                onClick={closeMobile}
              >
                <span className="sidebar-nav-icon">{renderNavIcon(item.icon)}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="sidebar-bottom">
          {user?.name && <p className="sidebar-user-name">{user.name}</p>}
          <Button variant="secondary" block onClick={handleLogout}>
            Log Out
          </Button>
        </div>
      </aside>

      <div className="app-shell-main">
        <div className="app-shell-toolbar">
          <button
            type="button"
            className="sidebar-toggle"
            aria-expanded={mobileOpen}
            aria-controls="app-sidebar"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((open) => !open)}
          >
            <span className="burger-line" />
            <span className="burger-line" />
            <span className="burger-line" />
          </button>
        </div>
        <Outlet />
      </div>
    </div>
  );
}
