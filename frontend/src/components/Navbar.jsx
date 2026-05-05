import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;
  const linkClass = (path) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive(path)
        ? 'bg-brand-50 text-brand-700'
        : 'text-slate-600 hover:bg-slate-100'
    }`;

  if (!user) return null;

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-8">
            <Link to="/dashboard" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <span className="font-bold text-lg text-slate-900">TaskFlow</span>
            </Link>
            <div className="hidden md:flex gap-1">
              <Link to="/dashboard" className={linkClass('/dashboard')}>Dashboard</Link>
              <Link to="/projects" className={linkClass('/projects')}>Projects</Link>
              <Link to="/tasks" className={linkClass('/tasks')}>My Tasks</Link>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2">
              <div className="w-8 h-8 bg-brand-100 text-brand-700 rounded-full flex items-center justify-center font-semibold text-sm">
                {user.name?.[0]?.toUpperCase()}
              </div>
              <div className="text-sm">
                <div className="font-medium text-slate-900 leading-tight">{user.name}</div>
                <div className="text-xs text-slate-500 leading-tight">{user.role}</div>
              </div>
            </div>
            <button onClick={handleLogout} className="btn-secondary !py-1.5 !px-3 text-sm">
              Logout
            </button>
          </div>
        </div>
        {/* Mobile nav */}
        <div className="md:hidden flex gap-1 pb-2">
          <Link to="/dashboard" className={linkClass('/dashboard')}>Dashboard</Link>
          <Link to="/projects" className={linkClass('/projects')}>Projects</Link>
          <Link to="/tasks" className={linkClass('/tasks')}>My Tasks</Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
