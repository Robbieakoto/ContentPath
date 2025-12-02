import React from 'react';
import { LayoutDashboard, Lightbulb, FileEdit, Calendar, BarChart2, Settings, LogOut } from 'lucide-react';
import { useAuth } from '../services/auth';

interface LayoutProps {
  children: React.ReactNode;
  activeView: string;
  onChangeView: (view: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeView, onChangeView }) => {
  const { logout } = useAuth();

  const navItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Home' },
    { id: 'ideas', icon: Lightbulb, label: 'Ideas' },
    { id: 'calendar', icon: Calendar, label: 'Plan' },
    { id: 'engagement', icon: BarChart2, label: 'Stats' },
    { id: 'settings', icon: Settings, label: 'Settings' },
  ];

  return (
    <div className="flex h-screen bg-background dark:bg-slate-900 text-slate-800 dark:text-slate-100 overflow-hidden transition-colors duration-300">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 transition-colors duration-300">
        <div 
          className="p-6 cursor-pointer hover:opacity-80 transition-opacity"
          onClick={logout}
          title="Sign Out"
        >
          <h1 className="text-2xl font-bold text-primary flex items-center gap-2">
            <FileEdit className="w-8 h-8" /> ContentPath
          </h1>
        </div>
        <nav className="flex-1 px-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onChangeView(item.id)}
              className={`flex items-center gap-3 w-full px-4 py-3 rounded-lg transition-colors ${
                activeView === item.id
                  ? 'bg-blue-50 dark:bg-slate-700 text-primary dark:text-blue-400 font-medium'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50'
              }`}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </button>
          ))}
        </nav>
        
        {/* Sidebar Footer / Logout */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-700">
            <button 
                onClick={logout}
                className="flex items-center gap-3 w-full px-4 py-3 rounded-lg text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors"
            >
                <LogOut className="w-5 h-5" />
                Sign Out
            </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
        <div className="flex-1 overflow-y-auto no-scrollbar pb-20 md:pb-0">
          {children}
        </div>

        {/* Mobile Bottom Nav */}
        <nav className="md:hidden absolute bottom-0 w-full bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex justify-around py-3 px-2 z-50 transition-colors duration-300">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onChangeView(item.id)}
              className={`flex flex-col items-center gap-1 p-2 rounded-lg ${
                activeView === item.id ? 'text-primary dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'
              }`}
            >
              <item.icon className={`w-6 h-6 ${activeView === item.id ? 'fill-current opacity-20' : ''}`} />
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          ))}
        </nav>
      </main>
    </div>
  );
};