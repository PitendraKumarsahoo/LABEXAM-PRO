import React from 'react';
import {
  BookOpen,
  ClipboardCheck,
  FileSearch,
  Home,
  Layers,
  LogIn,
  LogOut,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { AppView } from '../types/exam';

interface NavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  user: User | null;
  isAdmin: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  authLoading: boolean;
  mistakeCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  onNavigate,
  user,
  isAdmin,
  onSignIn,
  onSignOut,
  authLoading,
  mistakeCount,
}) => {
  const [menuOpen, setMenuOpen] = React.useState(false);

  const desktopLinks: { id: AppView; label: string; activeBorder: string }[] = [
    { id: 'mocks', label: 'Mock Tests', activeBorder: 'border-[#4169D8] text-[#142B49]' },
    { id: 'pyqs', label: 'PYQ Bank', activeBorder: 'border-[#16845D] text-[#142B49]' },
    { id: 'practice', label: 'Subjects', activeBorder: 'border-[#087F8C] text-[#142B49]' },
    { id: 'revision', label: 'Revision', activeBorder: 'border-[#16845D] text-[#142B49]' },
    { id: 'jobs', label: 'Govt Jobs', activeBorder: 'border-[#E5A83B] text-[#142B49]' },
  ];

  const mobileTabs: { id: AppView; label: string; icon: React.ReactNode; activeColor: string }[] = [
    { id: 'home', label: 'Home', icon: <Home className="w-5 h-5" />, activeColor: 'text-[#142B49]' },
    { id: 'mocks', label: 'Mocks', icon: <ClipboardCheck className="w-5 h-5" />, activeColor: 'text-[#4169D8]' },
    { id: 'pyqs', label: 'PYQs', icon: <FileSearch className="w-5 h-5" />, activeColor: 'text-[#16845D]' },
    { id: 'practice', label: 'Subjects', icon: <Layers className="w-5 h-5" />, activeColor: 'text-[#087F8C]' },
    { id: 'revision', label: 'Revision', icon: <BookOpen className="w-5 h-5" />, activeColor: 'text-[#16845D]' },
  ];

  return (
    <>
      {/* Top Bar: Clean 3-zone header with distinctive LABEXAM PRO crest */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#D5E1EE] shadow-[0_1px_12px_rgba(11,25,48,0.05)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[62px] md:h-[72px] flex items-center justify-between gap-8">
          {/* Zone 1: Distinctive LABEXAM PRO Logo */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer group"
          >
            <span
              className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#142B49] via-[#1C3D6B] to-[#087F8C] flex items-center justify-center shadow-sm group-hover:scale-[1.03] transition-transform"
              aria-hidden="true"
            >
              <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1">
                <path d="M9 3h6M10 3v5.4L5.6 17a3 3 0 0 0 2.66 4.4h7.48A3 3 0 0 0 18.4 17L14 8.4V3" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M7.5 15h9" stroke="#7CE4EE" strokeLinecap="round" />
                <circle cx="12" cy="18" r="1.1" fill="#E5A83B" stroke="none" />
              </svg>
            </span>
            <span className="text-[20px] md:text-[22px] font-extrabold tracking-tight text-[#142B49]">
              LABEXAM <span className="text-[#087F8C]">PRO</span>
            </span>
          </button>

          {/* Zone 2: 5 clean single-line navigation links */}
          <nav className="hidden md:flex items-center gap-7 text-[15px] font-bold text-[#4D627A]">
            {desktopLinks.map((link) => {
              const isActive = activeView === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => onNavigate(link.id)}
                  className={`py-2 transition-colors whitespace-nowrap shrink-0 border-b-[2.5px] cursor-pointer ${
                    isActive
                      ? link.activeBorder
                      : 'border-transparent hover:text-[#142B49] hover:border-[#9EB7D4]'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="relative flex items-center shrink-0">
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  className="min-h-[44px] px-4 py-2 text-[15px] font-bold text-[#142B49] bg-[#EAF1FA] hover:bg-[#DCE7F6] border border-[#C6D8EE] rounded-xl flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <UserIcon className="w-4 h-4 text-[#087F8C]" />
                  <span className="max-w-[120px] truncate">
                    {user.displayName?.split(' ')[0] || 'Account'}
                  </span>
                </button>

                {menuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-40"
                      onClick={() => setMenuOpen(false)}
                    />
                    <div className="absolute right-0 mt-2 w-68 bg-white border border-[#D5E1EE] rounded-2xl shadow-xl py-2 z-50">
                      <div className="px-4 py-3 border-b border-[#EAF1FA] bg-[#F2F5F9]/70">
                        <p className="text-[15px] font-bold text-[#142B49] truncate">
                          {user.displayName || 'DMLT Aspirant'}
                        </p>
                        <p className="text-xs text-[#4D627A] truncate mt-0.5">{user.email}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onNavigate('jobs');
                        }}
                        className="w-full text-left px-4 py-3 text-[15px] font-medium text-[#1E334D] hover:bg-[#F5F1E9] flex items-center justify-between md:hidden cursor-pointer"
                      >
                        <span>Govt Job Portals</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          onNavigate('revision');
                        }}
                        className="w-full text-left px-4 py-3 text-[15px] font-medium text-[#1E334D] hover:bg-[#E6F4ED] flex items-center justify-between cursor-pointer"
                      >
                        <span>Wrong Answer Notebook</span>
                        <span className="font-mono text-sm font-bold text-[#16845D] tabular-nums">
                          {mistakeCount}
                        </span>
                      </button>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            onNavigate('admin');
                          }}
                          className="w-full text-left px-4 py-3 text-[15px] font-bold text-[#4169D8] hover:bg-[#EAF1FA] flex items-center gap-2 cursor-pointer"
                        >
                          <ShieldCheck className="w-4 h-4" />
                          <span>Admin Quality Console</span>
                        </button>
                      )}
                      <div className="border-t border-[#EAF1FA] mt-1 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpen(false);
                            onSignOut();
                          }}
                          className="w-full text-left px-4 py-3 text-[15px] font-semibold text-[#C84332] hover:bg-[#FDF1ED] flex items-center gap-2 cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <button
                type="button"
                disabled={authLoading}
                onClick={onSignIn}
                className="min-h-[44px] px-5 py-2 text-[15px] font-bold text-white bg-gradient-to-r from-[#142B49] to-[#087F8C] hover:from-[#0B1930] hover:to-[#066570] rounded-xl shadow-sm flex items-center gap-2 transition-all whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Tab Bar (Compact 64px, <=15% viewport height, >=48px targets) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#D5E1EE] shadow-[0_-4px_16px_rgba(11,25,48,0.06)] pb-safe"
      >
        <div className="grid grid-cols-5 h-[64px] items-center">
          {mobileTabs.map((tab) => {
            const isActive = activeView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onNavigate(tab.id)}
                className={`relative flex flex-col items-center justify-center min-h-[48px] transition-colors cursor-pointer ${
                  isActive ? tab.activeColor : 'text-[#4D627A] hover:text-[#142B49]'
                }`}
              >
                {isActive && (
                  <span
                    className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[3px] rounded-b-full bg-current"
                    aria-hidden="true"
                  />
                )}
                {tab.icon}
                <span className={`text-xs mt-1 leading-none ${isActive ? 'font-extrabold' : 'font-semibold'}`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
