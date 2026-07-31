import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  LayoutDashboard, BookOpen, FileText, Trophy, BarChart3,
  Calendar, ClipboardList, LogOut, Menu, X, GraduationCap,
  Bell, Shield, Users, Zap
} from 'lucide-react';

const studentLinks = [
  { to: '/dashboard',        label: 'Dashboard',       icon: LayoutDashboard },
  { to: '/exams',            label: 'Exams',            icon: Calendar },
  { to: '/mock-tests',       label: 'Mock Tests',       icon: ClipboardList },
  { to: '/daily-quiz',       label: 'Daily Quiz',       icon: Zap },
  { to: '/previous-papers',  label: 'Papers',           icon: FileText },
  { to: '/performance',      label: 'Performance',      icon: BarChart3 },
  { to: '/leaderboard',      label: 'Leaderboard',      icon: Trophy },
];

const adminLinks = [
  { to: '/admin',           label: 'Overview',   icon: LayoutDashboard },
  { to: '/admin/exams',     label: 'Exams',      icon: Calendar },
  { to: '/admin/questions', label: 'Questions',  icon: BookOpen },
  { to: '/admin/tests',     label: 'Mock Tests', icon: ClipboardList },
  { to: '/admin/users',     label: 'Users',      icon: Users },
];

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  if (!user) return null;

  const links = isAdmin ? adminLinks : studentLinks;

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <nav className="bg-white border-b border-slate-100 sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <NavLink to={isAdmin ? '/admin' : '/dashboard'} className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-br from-primary to-indigo-500 rounded-xl flex items-center justify-center shadow-md">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="font-extrabold text-lg gradient-text hidden sm:block">GovExam Prep</span>
          </NavLink>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-1">
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to} to={to} end={to === '/admin'}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all
                   ${isActive ? 'bg-primary-50 text-primary' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'}`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </NavLink>
            ))}
          </div>

          {/* Right section */}
          <div className="flex items-center gap-2">
            {isAdmin && (
              <span className="hidden sm:flex badge badge-primary gap-1">
                <Shield className="w-3 h-3" /> Admin
              </span>
            )}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-xl">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary to-indigo-400 flex items-center justify-center text-white text-xs font-bold">
                {user.name?.[0]?.toUpperCase()}
              </div>
              <span className="text-sm font-medium text-slate-700 max-w-[120px] truncate">{user.name}</span>
            </div>
            <button onClick={handleLogout} className="btn-ghost btn-sm text-slate-500 hover:text-red-500 hidden sm:flex">
              <LogOut className="w-4 h-4" />
            </button>
            {/* Mobile hamburger */}
            <button onClick={() => setOpen(!open)} className="md:hidden p-2 rounded-lg hover:bg-slate-100">
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-slate-100 bg-white animate-slide-up">
          <div className="px-4 py-3 space-y-1">
            {links.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to} to={to} end={to === '/admin'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all
                   ${isActive ? 'bg-primary-50 text-primary' : 'text-slate-600'}`}
              >
                <Icon className="w-4 h-4" /> {label}
              </NavLink>
            ))}
            <div className="pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2 px-3 py-2 text-sm text-slate-600">
                <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center text-white text-xs font-bold">
                  {user.name?.[0]?.toUpperCase()}
                </div>
                {user.name}
              </div>
              <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-red-500 font-medium rounded-xl hover:bg-red-50">
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
