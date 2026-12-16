import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Bell,
  Building2,
  LogOut,
  Calendar,
  MessageSquare,
  ChevronDown,
  Check,
  SlidersHorizontal,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const Header: React.FC = () => {
  const {
    currentUser,
    currentSchool,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    setIsGlobalSearchOpen,
    setCurrentNav,
    setAuthScreen,
    changeAcademicTerm,
    setIsTermManagerOpen,
  } = useApp();

  const [isNotifDropdownOpen, setIsNotifDropdownOpen] = useState(false);
  const [isTermDropdownOpen, setIsTermDropdownOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const termRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setIsNotifDropdownOpen(false);
      }
      if (termRef.current && !termRef.current.contains(event.target as Node)) {
        setIsTermDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard shortcut listener for Ctrl+K / Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsGlobalSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setIsGlobalSearchOpen]);

  const getRoleLabel = () => {
    switch (currentUser.role) {
      case 'teacher':
        return 'Class Teacher';
      case 'accountant':
        return 'Chief Accountant / Bursar';
      case 'parent':
        return 'Parent / Legal Guardian';
      case 'school_admin':
      default:
        return 'School Administrator';
    }
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6 lg:gap-10 z-20">
      {/* Left: Global Search (Bounded width with clear breathing room) */}
      <div className="w-64 sm:w-80 md:w-96 flex-shrink-0">
        <button
          onClick={() => setIsGlobalSearchOpen(true)}
          className="w-full flex items-center justify-between px-3.5 py-2 text-xs text-slate-400 bg-slate-50/90 hover:bg-slate-100 border border-slate-200 rounded-xl transition-all shadow-xs group"
        >
          <span className="flex items-center gap-2 truncate">
            <Search className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 flex-shrink-0" />
            <span className="text-slate-500 font-normal truncate">
              Search students, staff, records...
            </span>
          </span>
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-medium text-slate-500 bg-white border border-slate-200 rounded shadow-xs ml-2 flex-shrink-0">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Right Controls: School Info, Term Pill, Notifications, User Profile & Log Out */}
      <div className="flex items-center gap-3 sm:gap-4 flex-shrink-0">
        {/* Term & Academic Year Pill (Interactive Switcher for Admin, Read-only for other roles) */}
        {currentUser.role === 'school_admin' ? (
          <div className="relative hidden md:block" ref={termRef}>
            <button
              type="button"
              onClick={() => setIsTermDropdownOpen((prev) => !prev)}
              title="Click to switch active school term or transition to a new term"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100/90 hover:bg-blue-50 text-slate-700 text-xs font-medium border border-slate-200 hover:border-blue-300 shadow-xs transition-colors cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5 text-blue-600" />
              <span className="hidden lg:inline">{currentSchool.academicYear}</span>
              <span className="hidden lg:inline text-slate-300">•</span>
              <span className="text-blue-700 font-bold">{currentSchool.currentTerm}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                  isTermDropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {isTermDropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white border border-slate-200 rounded-xl shadow-xl p-2 z-50 text-xs space-y-2 animate-fadeIn">
                <div className="px-2.5 py-1.5 border-b border-slate-100">
                  <p className="font-bold text-slate-900">Switch Academic Term</p>
                  <p className="text-[10px] text-slate-500">
                    Active Session: {currentSchool.academicYear}
                  </p>
                </div>

                <div className="space-y-1">
                  {(['Term 1', 'Term 2', 'Term 3'] as const).map((term) => {
                    const isActive = currentSchool.currentTerm === term;
                    return (
                      <button
                        key={term}
                        type="button"
                        onClick={() => {
                          changeAcademicTerm({ term });
                          setIsTermDropdownOpen(false);
                        }}
                        className={`w-full px-2.5 py-2 rounded-lg flex items-center justify-between transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-blue-50 text-blue-700 font-bold'
                            : 'text-slate-700 hover:bg-slate-100 font-medium'
                        }`}
                      >
                        <span>{term}</span>
                        {isActive && <Check className="w-3.5 h-3.5 text-blue-600" />}
                      </button>
                    );
                  })}
                </div>

                <div className="pt-1.5 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setIsTermDropdownOpen(false);
                      setIsTermManagerOpen(true);
                    }}
                    className="w-full px-2.5 py-2 rounded-lg bg-[#0B2545] hover:bg-blue-900 text-white font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>New Term Transition & Year...</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100/90 text-slate-700 text-xs font-medium border border-slate-200 shadow-xs">
            <Calendar className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden lg:inline">{currentSchool.academicYear}</span>
            <span className="hidden lg:inline text-slate-300">•</span>
            <span className="text-blue-700 font-semibold">{currentSchool.currentTerm}</span>
          </div>
        )}

        {/* Registered School Badge (Display Only - No Changing School) */}
        <div
          className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-slate-800 bg-slate-50/90 border border-slate-200/90 rounded-lg shadow-2xs select-none"
          title={`Registered School: ${currentSchool.name}`}
        >
          <Building2 className="w-3.5 h-3.5 text-blue-600 flex-shrink-0" />
          <span className="truncate max-w-[140px] sm:max-w-[200px] md:max-w-[280px] font-bold text-slate-900 tracking-tight">
            {currentSchool.name}
          </span>
        </div>

        {/* Chat / Messages Button for Admin */}
        {currentUser.role === 'school_admin' && (
          <button
            onClick={() => setCurrentNav('communications')}
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors relative"
            title="Messages & Chat with Teachers and Parents"
          >
            <MessageSquare className="w-4 h-4" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-emerald-500 rounded-full ring-2 ring-white" />
          </button>
        )}

        {/* Notifications Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => setIsNotifDropdownOpen(!isNotifDropdownOpen)}
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors relative"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white" />
            )}
          </button>

          {isNotifDropdownOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-xl py-2 z-50 text-xs">
              <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                <span className="font-bold text-slate-900">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllNotificationsRead}
                    className="text-[11px] text-blue-600 hover:underline font-medium"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                {notifications.length === 0 ? (
                  <p className="text-center py-6 text-slate-400">No new notices</p>
                ) : (
                  notifications.slice(0, 4).map((notif) => (
                    <div
                      key={notif.id}
                      onClick={() => markNotificationRead(notif.id)}
                      className={`p-3 hover:bg-slate-50 cursor-pointer ${
                        !notif.isRead ? 'bg-blue-50/40' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-900 truncate">
                          {notif.title}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {notif.timestamp}
                        </span>
                      </div>
                      <p className="mt-1 text-slate-600 leading-normal text-[11px]">
                        {notif.message}
                      </p>
                    </div>
                  ))
                )}
              </div>
              <div className="p-2 border-t border-slate-100 text-center bg-slate-50/30">
                <button
                  onClick={() => {
                    setCurrentNav('notifications');
                    setIsNotifDropdownOpen(false);
                  }}
                  className="text-xs text-blue-600 font-medium hover:underline"
                >
                  View all notices
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Current User Pill & Log Out (NO Persona Switcher - Users cannot switch dashboards) */}
        <div className="flex items-center gap-3 pl-2 border-l border-slate-200">
          <div className="hidden sm:flex flex-col text-right">
            <span className="text-xs font-bold text-slate-900 leading-tight">
              {currentUser.name}
            </span>
            <span className="text-[10px] text-slate-500 font-medium">
              {getRoleLabel()}
            </span>
          </div>

          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-xs flex-shrink-0">
            {currentUser.name
              .split(' ')
              .map((n) => n[0])
              .slice(0, 2)
              .join('')}
          </div>

          <button
            onClick={() => setAuthScreen('login')}
            title="Log Out of Platform"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200/80 rounded-xl transition-all shadow-2xs active:scale-[0.98]"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Log Out</span>
          </button>
        </div>
      </div>
    </header>
  );
};
