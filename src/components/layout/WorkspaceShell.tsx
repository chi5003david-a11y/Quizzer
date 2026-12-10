import React, { useState } from 'react';
import {
  LayoutDashboard,
  FileText,
  PlusCircle,
  History,
  TrendingUp,
  UserCircle,
  LogOut,
  Menu,
  X,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { LEARNER_CATEGORY_LABELS } from '../../types';
import { BrandLogo } from '../ui/BrandLogo';
import { Button, UserAvatar } from '../ui/DesignPrimitives';

interface WorkspaceShellProps {
  currentTab: string;
  onNavigate: (tab: string) => void;
  onOpenUpload: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
  { id: 'materials', label: 'Study Materials', icon: FileText },
  { id: 'create-exam', label: 'Create Exam', icon: PlusCircle },
  { id: 'history', label: 'Exam History', icon: History },
  { id: 'profile', label: 'Learning Analytics', icon: TrendingUp },
  { id: 'account-profile', label: 'Account & Profile', icon: UserCircle },
];

const TAB_TITLES: Record<string, string> = {
  dashboard: 'Overview',
  materials: 'Study Materials',
  'material-detail': 'Material Details',
  'create-exam': 'Create Examination',
  'active-exam': 'Active Examination',
  results: 'Examination Results',
  review: 'Answer Explanations',
  history: 'Examination History',
  profile: 'Learning Analytics',
  'account-profile': 'Account & Profile',
};

export const WorkspaceShell: React.FC<WorkspaceShellProps> = ({
  currentTab,
  onNavigate,
  onOpenUpload,
  children,
}) => {
  const { userProfile, materials, activeExam, logout } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (tabId: string) => {
    setMobileMenuOpen(false);
    onNavigate(tabId);
  };

  const pageTitle = TAB_TITLES[currentTab] || 'Workspace';

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-[#E5E3F1]">
      {/* Brand Zone */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-[#E5E3F1] shrink-0">
        <button
          type="button"
          onClick={() => handleNavClick('dashboard')}
          className="text-left focus-visible:outline-2 focus-visible:outline-[#7655D9] rounded-lg"
        >
          <BrandLogo size="md" />
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#77758A] hover:text-[#17152A] hover:bg-[#F7F7FC]"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto" aria-label="Primary navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive =
            currentTab === item.id ||
            (item.id === 'materials' && currentTab === 'material-detail') ||
            (item.id === 'history' && (currentTab === 'results' || currentTab === 'review'));

          return (
            <button
              key={item.id}
              id={`nav-tab-${item.id}`}
              type="button"
              disabled={Boolean(activeExam)}
              onClick={() => handleNavClick(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-[#F2EFFB] text-[#35216B] font-semibold'
                  : 'text-[#77758A] hover:text-[#17152A] hover:bg-[#F7F7FC]'
              } disabled:opacity-45 disabled:cursor-not-allowed`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-[#7655D9]' : 'text-[#77758A]'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'materials' && materials.length > 0 && (
                <span className="text-xs font-mono tabular-nums text-[#77758A]">
                  {materials.length}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom User & Company Attribution */}
      <div className="p-3 border-t border-[#E5E3F1] space-y-2 shrink-0">
        {userProfile && (
          <button
            type="button"
            disabled={Boolean(activeExam)}
            onClick={() => handleNavClick('account-profile')}
            className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-[#F7F7FC] transition-colors text-left disabled:opacity-50"
          >
            <UserAvatar
              firstName={userProfile.firstName}
              lastName={userProfile.lastName}
              imageUrl={userProfile.profileImageUrl}
              size="md"
            />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold text-[#17152A] truncate">
                {userProfile.firstName} {userProfile.lastName}
              </div>
              <div className="text-xs text-[#77758A] truncate">
                {LEARNER_CATEGORY_LABELS[userProfile.learnerCategory]}
              </div>
            </div>
          </button>
        )}

        <div className="flex items-center justify-between px-2 pt-1">
          <span className="text-[11px] text-[#77758A] font-medium">JoLight Technologies</span>
          <button
            id="sidebar-logout-btn"
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#77758A] hover:text-[#DC2626] py-1 px-2 rounded-md hover:bg-[#FEF2F2] transition-colors whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F7FC] text-[#17152A] flex">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile / Tablet Slide-Over Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#17152A]/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Clean Top Utility Bar */}
        <header className="sticky top-0 z-30 h-14 sm:h-16 bg-white border-b border-[#E5E3F1] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-[#17152A] hover:bg-[#F7F7FC]"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="lg:hidden">
              <BrandLogo size="sm" />
            </div>
            <div className="hidden lg:flex items-center gap-2 text-sm min-w-0">
              <span className="text-[#77758A]">EXAMORA AI</span>
              <span className="text-[#CFCBE4]" aria-hidden="true">/</span>
              <span className="font-semibold text-[#17152A] truncate">{pageTitle}</span>
            </div>
          </div>

          {/* Right Action Area */}
          {activeExam ? (
            <div className="text-xs font-semibold text-[#35216B] bg-[#F2EFFB] px-3 py-1.5 rounded-lg border border-[#DCD4F7] truncate max-w-xs">
              Exam in Progress · {activeExam.title}
            </div>
          ) : (
            <div className="flex items-center gap-2.5 shrink-0">
              <Button
                variant="outline"
                size="sm"
                onClick={onOpenUpload}
                className="hidden sm:inline-flex"
              >
                <Upload className="w-3.5 h-3.5 text-[#7655D9]" />
                <span>Upload Material</span>
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => handleNavClick('create-exam')}
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>New Exam</span>
              </Button>
            </div>
          )}
        </header>

        {/* Main Viewport */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-12">
          {children}
        </main>
      </div>
    </div>
  );
};
