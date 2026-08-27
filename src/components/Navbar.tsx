import React from 'react';
import {
  GraduationCap,
  LayoutDashboard,
  FileText,
  PlusCircle,
  History,
  TrendingUp,
  LogOut,
  User as UserIcon,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  onOpenAuth: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentTab, setCurrentTab, onOpenAuth }) => {
  const { user, logout, materials, activeExam } = useApp();

  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div
            id="brand-logo-btn"
            onClick={() => !activeExam && setCurrentTab('dashboard')}
            className="flex items-center space-x-3 cursor-pointer group select-none"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-blue-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-200">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="font-bold text-xl tracking-tight text-white font-serif">
                  Examora
                </span>
                <span className="text-xs font-semibold px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  AI
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium tracking-wide">
                Pedagogical Assessment Platform
              </p>
            </div>
          </div>

          {/* Navigation Links - Hidden during active exam */}
          {!activeExam && (
            <nav className="hidden md:flex items-center space-x-1">
              <button
                id="nav-tab-dashboard"
                onClick={() => setCurrentTab('dashboard')}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  currentTab === 'dashboard'
                    ? 'bg-slate-800 text-indigo-400 shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Dashboard</span>
              </button>

              <button
                id="nav-tab-materials"
                onClick={() => setCurrentTab('materials')}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  currentTab === 'materials'
                    ? 'bg-slate-800 text-indigo-400 shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span>Materials</span>
                <span className="ml-1 text-xs px-1.5 py-0.2 rounded-full bg-slate-700 text-slate-300">
                  {materials.length}
                </span>
              </button>

              <button
                id="nav-tab-create-exam"
                onClick={() => setCurrentTab('create-exam')}
                className={`flex items-center space-x-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${
                  currentTab === 'create-exam'
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-indigo-950/70 border border-indigo-700/50 text-indigo-300 hover:bg-indigo-900/80 hover:text-white'
                }`}
              >
                <PlusCircle className="w-4 h-4 text-indigo-400 group-hover:text-white" />
                <span>Create Exam</span>
              </button>

              <button
                id="nav-tab-history"
                onClick={() => setCurrentTab('history')}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  currentTab === 'history'
                    ? 'bg-slate-800 text-indigo-400 shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <History className="w-4 h-4" />
                <span>History</span>
              </button>

              <button
                id="nav-tab-profile"
                onClick={() => setCurrentTab('profile')}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  currentTab === 'profile'
                    ? 'bg-slate-800 text-indigo-400 shadow-sm'
                    : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <TrendingUp className="w-4 h-4" />
                <span>AI Profile</span>
              </button>
            </nav>
          )}

          {/* Active Exam Badge */}
          {activeExam && (
            <div className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
              <span>Exam in Progress: {activeExam.title}</span>
            </div>
          )}

          {/* Right Action: User Status */}
          <div className="flex items-center space-x-3">
            {user ? (
              <div className="flex items-center space-x-3">
                <div className="hidden sm:flex flex-col text-right">
                  <span className="text-sm font-semibold text-slate-200 leading-tight">
                    {user.name}
                  </span>
                  <span className="text-xs text-slate-400">{user.email}</span>
                </div>
                <div className="w-9 h-9 rounded-full ring-2 ring-indigo-500/30 overflow-hidden bg-slate-800 flex items-center justify-center">
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    <UserIcon className="w-5 h-5 text-slate-300" />
                  )}
                </div>
                <button
                  id="user-logout-btn"
                  onClick={logout}
                  title="Sign Out"
                  className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800/80 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                id="user-signin-btn"
                onClick={onOpenAuth}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium shadow-md shadow-indigo-600/20 transition-all"
              >
                Sign In
              </button>
            )}
          </div>
        </div>

        {/* Mobile Navigation bar */}
        {!activeExam && (
          <div className="flex md:hidden items-center justify-around py-2 border-t border-slate-800/80 text-xs">
            <button
              onClick={() => setCurrentTab('dashboard')}
              className={`flex flex-col items-center py-1 px-2 ${
                currentTab === 'dashboard' ? 'text-indigo-400 font-semibold' : 'text-slate-400'
              }`}
            >
              <LayoutDashboard className="w-4 h-4 mb-0.5" />
              <span>Home</span>
            </button>
            <button
              onClick={() => setCurrentTab('materials')}
              className={`flex flex-col items-center py-1 px-2 ${
                currentTab === 'materials' ? 'text-indigo-400 font-semibold' : 'text-slate-400'
              }`}
            >
              <FileText className="w-4 h-4 mb-0.5" />
              <span>Materials</span>
            </button>
            <button
              onClick={() => setCurrentTab('create-exam')}
              className={`flex flex-col items-center py-1 px-2 ${
                currentTab === 'create-exam' ? 'text-indigo-400 font-semibold' : 'text-slate-400'
              }`}
            >
              <PlusCircle className="w-4 h-4 mb-0.5" />
              <span>Exam</span>
            </button>
            <button
              onClick={() => setCurrentTab('history')}
              className={`flex flex-col items-center py-1 px-2 ${
                currentTab === 'history' ? 'text-indigo-400 font-semibold' : 'text-slate-400'
              }`}
            >
              <History className="w-4 h-4 mb-0.5" />
              <span>History</span>
            </button>
            <button
              onClick={() => setCurrentTab('profile')}
              className={`flex flex-col items-center py-1 px-2 ${
                currentTab === 'profile' ? 'text-indigo-400 font-semibold' : 'text-slate-400'
              }`}
            >
              <TrendingUp className="w-4 h-4 mb-0.5" />
              <span>Profile</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
