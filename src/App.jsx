import { Routes, Route } from 'react-router-dom';
import AuthenticatedLayout from './components/AuthenticatedLayout';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import RoleRoute from './components/RoleRoute';
import Landing from './pages/Landing';
import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import CreateTask from './pages/CreateTask';
import TaskList from './pages/TaskList';
import ViewTask from './pages/ViewTask';
import Calendar from './pages/Calendar';
import Profile from './pages/Profile';
import AdminDashboard from './pages/admin/AdminDashboard';
import Users from './pages/admin/Users';
import AdminTasks from './pages/admin/Tasks';
import AdminProfile from './pages/admin/Profile';
import Settings from './pages/admin/Settings';
import EditUser from './pages/admin/EditUser';
import About from './pages/About';
import Contact from './pages/Contact';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Landing />} />
        <Route path="register" element={<Register />} />
        <Route path="login" element={<Login />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AuthenticatedLayout />}>
            <Route path="dashboard" element={<RoleRoute allowedRoles={['user']}><Dashboard /></RoleRoute>} />
            <Route path="tasks" element={<RoleRoute allowedRoles={['user']}><TaskList /></RoleRoute>} />
            <Route path="tasks/create" element={<RoleRoute allowedRoles={['user']}><CreateTask /></RoleRoute>} />
            <Route path="tasks/view" element={<RoleRoute allowedRoles={['user']}><ViewTask /></RoleRoute>} />
            <Route path="tasks/view/:id" element={<RoleRoute allowedRoles={['user']}><ViewTask /></RoleRoute>} />
            <Route path="calendar" element={<RoleRoute allowedRoles={['user']}><Calendar /></RoleRoute>} />
            <Route path="profile" element={<RoleRoute allowedRoles={['user']}><Profile /></RoleRoute>} />
            <Route path="admin/dashboard" element={<RoleRoute allowedRoles={['admin']}><AdminDashboard /></RoleRoute>} />
            <Route path="admin/users" element={<RoleRoute allowedRoles={['admin']}><Users /></RoleRoute>} />
            <Route path="admin/tasks" element={<RoleRoute allowedRoles={['admin']}><AdminTasks /></RoleRoute>} />
            <Route path="admin/users/edit/:id" element={<RoleRoute allowedRoles={['admin']}><EditUser /></RoleRoute>} />
            <Route path="admin/profile" element={<RoleRoute allowedRoles={['admin']}><AdminProfile /></RoleRoute>} />
            <Route path="admin/settings" element={<RoleRoute allowedRoles={['admin']}><Settings /></RoleRoute>} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}
