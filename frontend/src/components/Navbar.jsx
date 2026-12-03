import { Link } from 'react-router-dom';

function Navbar({ user, onLogout }) {
  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand">
          Career Connect
        </Link>

        <div className="nav-links">
          <Link to="/">Browse Jobs</Link>

          {!user && (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register" className="btn btn-sm">
                Register
              </Link>
            </>
          )}

          {user && user.role === 'seeker' && (
            <Link to="/seeker">My Applications</Link>
          )}

          {user && user.role === 'employer' && (
            <Link to="/employer">Employer Dashboard</Link>
          )}

          {user && user.role === 'admin' && (
            <Link to="/admin">Admin Panel</Link>
          )}

          {user && (
            <>
              <Link to="/profile">Profile ({user.name})</Link>
              <button onClick={onLogout} className="btn btn-outline btn-sm">
                Logout
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
