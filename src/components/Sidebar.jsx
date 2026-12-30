import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  CheckSquare,
  CalendarClock,
  BookOpen,
  StickyNote,
  CalendarDays,
  BarChart3,
  Settings,
  GraduationCap,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/tasks', label: 'My Tasks', icon: CheckSquare, badgeKey: 'pendingTasks' },
  { to: '/planner', label: 'Study Planner', icon: CalendarClock },
  { to: '/subjects', label: 'Subjects', icon: BookOpen },
  { to: '/notes', label: 'Notes', icon: StickyNote },
  { to: '/timetable', label: 'Timetable', icon: CalendarDays },
  { to: '/progress', label: 'Progress', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const { dashboardStats, settings } = useApp();

  const initials = (settings.profile.name || 'S')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const renderNavContent = (isMobile = false) => (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#0f1329] via-[#131836] to-[#0d1024] text-slate-300 border-r border-white/5 select-none">
      {/* Brand header */}
      <div
        className={`flex items-center h-16 px-4 border-b border-white/10 shrink-0 ${
          !isMobile && collapsed ? 'justify-center' : 'justify-between'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/30 shrink-0">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          {(isMobile || !collapsed) && (
            <div className="min-w-0">
              <span className="block text-base font-extrabold text-white tracking-tight leading-tight">
                StudyMate
              </span>
              <span className="block text-[10px] font-medium uppercase tracking-widest text-indigo-300/80">
                Study Planner
              </span>
            </div>
          )}
        </div>

        {isMobile ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        ) : (
          !collapsed && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )
        )}
      </div>

      {/* Expand button when collapsed on desktop */}
      {!isMobile && collapsed && (
        <div className="flex justify-center pt-3">
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Expand sidebar"
            title="Expand sidebar"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end, badgeKey }) => {
          const badgeVal = badgeKey ? dashboardStats[badgeKey] : 0;
          return (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => isMobile && setMobileOpen(false)}
              title={!isMobile && collapsed ? label : undefined}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                  !isMobile && collapsed ? 'justify-center px-2' : ''
                } ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600/90 to-indigo-600/90 text-white shadow-md shadow-indigo-900/40'
                    : 'text-slate-300/85 hover:text-white hover:bg-white/[0.07]'
                }`
              }
            >
              <Icon className="w-5 h-5 shrink-0" />
              {(isMobile || !collapsed) && (
                <>
                  <span className="truncate flex-1">{label}</span>
                  {badgeVal > 0 && (
                    <span className="px-2 py-0.5 text-[11px] font-bold rounded-full bg-white/15 text-indigo-100">
                      {badgeVal}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom study goal widget & profile strip */}
      <div className="p-3 border-t border-white/10 shrink-0">
        {(isMobile || !collapsed) && (
          <div className="mb-3 p-3.5 rounded-xl bg-white/[0.06] border border-white/10">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-indigo-200">Overall Completion</span>
              <span className="font-bold text-white">{dashboardStats.completionPercentage}%</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-400 to-violet-400 transition-all duration-500"
                style={{ width: `${dashboardStats.completionPercentage}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-2">
              {dashboardStats.completedTasks} of {dashboardStats.totalTasks} tasks completed
            </p>
          </div>
        )}

        <NavLink
          to="/settings"
          onClick={() => isMobile && setMobileOpen(false)}
          className={`flex items-center gap-3 p-2 rounded-xl hover:bg-white/[0.07] transition-colors ${
            !isMobile && collapsed ? 'justify-center' : ''
          }`}
          title={!isMobile && collapsed ? settings.profile.name : undefined}
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
            {initials || 'ST'}
          </div>
          {(isMobile || !collapsed) && (
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white truncate">{settings.profile.name}</p>
              <p className="text-[11px] text-slate-400 truncate">
                {settings.profile.semester || settings.profile.major || 'Student Account'}
              </p>
            </div>
          )}
        </NavLink>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block fixed top-0 left-0 z-30 h-screen transition-all duration-200 ease-in-out ${
          collapsed ? 'w-[76px]' : 'w-[260px]'
        }`}
      >
        {renderNavContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm animate-fade-in"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-[270px] max-w-[82vw] h-full shadow-2xl">
            {renderNavContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
