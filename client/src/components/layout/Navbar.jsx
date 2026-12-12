import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const linkClass = ({ isActive }) => `rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'}`;

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link to="/dashboard" className="text-lg font-bold tracking-tight text-slate-950">InternTrack</Link>
        <nav className="order-3 flex w-full flex-wrap gap-1 sm:order-2 sm:ml-6 sm:w-auto" aria-label="Primary">
          <NavLink to="/dashboard" className={linkClass}>Dashboard</NavLink>
          <NavLink to="/applications" className={linkClass}>Applications</NavLink>
          <NavLink to="/analytics" className={linkClass}>Analytics</NavLink>
        </nav>
        <div className="order-2 ml-auto flex items-center gap-3 sm:order-3">
          <span className="hidden max-w-44 truncate text-sm text-slate-600 md:block">{user?.name || user?.email}</span>
          <Link to="/applications/new" className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-700">+ New</Link>
          <button type="button" onClick={handleLogout} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">Logout</button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
