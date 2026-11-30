import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const roleLabel = {
  ADMIN: 'Admin',
  USER: 'User',
  STORE_OWNER: 'Store Owner',
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  if (!user) return null;

  return (
    <header className="topbar">
      <div className="brand-wrap">
        <div className="brand-mark">R</div>
        <div className="brand">RateMyStore</div>
      </div>
      <nav className="nav-links">
        {user.role === 'ADMIN' && (
          <>
            <Link to="/admin">Dashboard</Link>
            <Link to="/admin/users">Users</Link>
            <Link to="/admin/stores">Stores</Link>
            <Link to="/admin/add-user">Add User</Link>
            <Link to="/admin/add-store">Add Store</Link>
          </>
        )}
        {user.role === 'USER' && <Link to="/user/stores">Stores</Link>}
        {user.role === 'STORE_OWNER' && <Link to="/owner">Dashboard</Link>}
        <Link to="/change-password">Password</Link>
        <div className="user-chip">
          <span className="role-tag">{roleLabel[user.role] || user.role}</span>
          <span className="who" title={user.email}>
            {user.name}
          </span>
          <button type="button" className="linkish" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>
    </header>
  );
}
