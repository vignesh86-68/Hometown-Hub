import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';
import Logo from './Logo';
import Avatar from './Avatar';

export default function NavBar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center">
          <Logo size={30} showWordmark />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-6 text-sm font-medium text-neutral-600 sm:flex">
          {isAuthenticated ? (
            <>
              <Link to="/dashboard" className="transition-colors hover:text-brand-700">
                Feed
              </Link>
              <Link to="/communities" className="transition-colors hover:text-brand-700">
                Communities
              </Link>
              {user?.role === 'platformAdmin' && (
                <Link to="/admin" className="transition-colors hover:text-brand-700">
                  Admin
                </Link>
              )}
              <NotificationBell />
              <span className="text-neutral-400">|</span>
              <span className="flex items-center gap-2 text-neutral-800">
                <Avatar name={user?.name} size="xs" />
                {user?.name}
              </span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-red-600 transition-colors hover:bg-red-50"
              >
                <LogOut size={16} /> Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="transition-colors hover:text-brand-700">
                Log in
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-brand-600 px-4 py-2 text-white transition-colors hover:bg-brand-700"
              >
                Sign up
              </Link>
            </>
          )}
        </nav>

        {/* Mobile menu toggle */}
        <div className="flex items-center gap-1 sm:hidden">
          {isAuthenticated && <NotificationBell />}
          <button aria-label="Toggle menu" onClick={() => setMenuOpen((prev) => !prev)}>
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile menu panel */}
      {menuOpen && (
        <nav className="flex animate-[fadeIn_0.15s_ease-out] flex-col gap-1 border-t border-neutral-200 bg-white px-4 py-3 sm:hidden">
          {isAuthenticated ? (
            <>
              <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2 transition-colors hover:bg-neutral-100">
                Feed
              </Link>
              <Link to="/communities" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2 transition-colors hover:bg-neutral-100">
                Communities
              </Link>
              {user?.role === 'platformAdmin' && (
                <Link to="/admin" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2 transition-colors hover:bg-neutral-100">
                  Admin
                </Link>
              )}
              <span className="px-3 py-1 text-sm text-neutral-500">Signed in as {user?.name}</span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-left text-red-600 transition-colors hover:bg-red-50"
              >
                <LogOut size={16} /> Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2 transition-colors hover:bg-neutral-100">
                Log in
              </Link>
              <Link
                to="/register"
                onClick={() => setMenuOpen(false)}
                className="rounded-lg bg-brand-600 px-3 py-2 text-white transition-colors hover:bg-brand-700"
              >
                Sign up
              </Link>
            </>
          )}
        </nav>
      )}
    </header>
  );
}
