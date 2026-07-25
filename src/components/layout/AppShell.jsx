import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../universal/Button';

const getNavLinkClassName = ({ isActive }) => {
  return isActive ? 'nav-link nav-link-active' : 'nav-link';
};

export function AppShell() {
  const { isAuthenticated, logout, user } = useAuth();

  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink className="brand" to="/dashboard">Mini Logistic Hub</NavLink>
        <nav className="nav-actions" aria-label="Primary navigation">
          {isAuthenticated ? (
            <>
              <span className="user-pill">{user?.role || 'user'}</span>
              <Button label="Sign out" type="button" variant="ghost" onClick={logout} />
            </>
          ) : (
            <>
              <NavLink className={getNavLinkClassName} to="/login">Login</NavLink>
              <NavLink className={getNavLinkClassName} to="/register">Register</NavLink>
            </>
          )}
        </nav>
      </header>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
