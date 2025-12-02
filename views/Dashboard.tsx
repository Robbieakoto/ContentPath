import React, { useState, useRef, useEffect } from 'react';
import { useAppStore } from '../services/store';
import { useAuth } from '../services/auth';
import { Plus, Calendar, FileText, TrendingUp, Bell, Lightbulb, Clock, Check, X } from 'lucide-react';
import { ContentStatus } from '../types';

interface DashboardProps {
  onChangeView: (view: string) => void;
  onEditDraft: (id: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onChangeView, onEditDraft }) => {
  const { drafts, ideas, getUpcomingPosts, notifications, markAllNotificationsAsRead, deleteNotification } = useAppStore();
  const { user } = useAuth();
  
  const upcoming = getUpcomingPosts();
  const nextPost = upcoming[0];
  const draftCount = drafts.filter(d => d.status === ContentStatus.DRAFT).length;
  const unreadCount = notifications.filter(n => !n.read).length;

  const [showNotifications, setShowNotifications] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotificationClick = (notificationId: string, relatedDraftId?: string) => {
      // Mark just this one as read? Or leave as unread? 
      // For now, let's keep them unread until "Mark All Read" or we could implement markSingleRead in store.
      // But typically clicking an item implies reading it.
      if (relatedDraftId) {
          onEditDraft(relatedDraftId);
          setShowNotifications(false);
      }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8">
      <header className="flex justify-between items-center relative">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Hello, {user?.name.split(' ')[0] || 'Creator'} 👋</h2>
          <p className="text-slate-500 dark:text-slate-400">Ready to inspire your network today?</p>
        </div>
        
        {/* Notification Bell & Dropdown */}
        <div className="relative" ref={notificationRef}>
            <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 bg-white dark:bg-slate-800 rounded-full shadow-sm hover:shadow-md text-slate-600 dark:text-slate-300 transition-colors focus:outline-none"
            >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border-2 border-white dark:border-slate-800 animate-pulse"></span>}
            </button>

            {/* Notification Dropdown */}
            {showNotifications && (
                <div className="absolute right-0 top-12 w-80 md:w-96 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-100 dark:border-slate-700 z-50 animate-in fade-in zoom-in-95 duration-200 overflow-hidden">
                    <div className="flex items-center justify-between p-4 border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50">
                        <h3 className="font-semibold text-slate-800 dark:text-slate-100">Notifications</h3>
                        {unreadCount > 0 && (
                            <button 
                                onClick={markAllNotificationsAsRead}
                                className="text-xs font-medium text-primary dark:text-blue-400 hover:underline flex items-center gap-1"
                            >
                                <Check className="w-3 h-3" /> Mark all read
                            </button>
                        )}
                    </div>
                    <div className="max-h-[300px] overflow-y-auto no-scrollbar">
                        {notifications.length > 0 ? (
                            notifications.map(note => (
                                <div 
                                    key={note.id} 
                                    className={`p-4 border-b border-slate-50 dark:border-slate-700 last:border-0 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors group relative ${!note.read ? 'bg-blue-50/30 dark:bg-blue-900/10' : ''}`}
                                >
                                    <div 
                                        className="cursor-pointer"
                                        onClick={() => handleNotificationClick(note.id, note.relatedDraftId)}
                                    >
                                        <div className="flex justify-between items-start mb-1">
                                            <h4 className={`text-sm font-semibold ${!note.read ? 'text-primary dark:text-blue-400' : 'text-slate-700 dark:text-slate-300'}`}>
                                                {note.title}
                                            </h4>
                                            <span className="text-[10px] text-slate-400">
                                                {new Date(note.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed pr-6">{note.message}</p>
                                    </div>
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); deleteNotification(note.id); }}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 p-1.5 text-slate-400 hover:text-red-500 transition-all"
                                        title="Remove"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                            ))
                        ) : (
                            <div className="p-8 text-center text-slate-400 dark:text-slate-500">
                                <Bell className="w-8 h-8 mx-auto mb-2 opacity-20" />
                                <p className="text-sm">No new notifications</p>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
      </header>

      {/* Hero Section: Next Scheduled Post */}
      <div className="bg-gradient-to-r from-primary to-blue-600 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-4 text-blue-100 text-sm font-medium">
            <Calendar className="w-4 h-4" /> 
            {nextPost ? 'Up Next' : 'Nothing Scheduled'}
          </div>
          
          {nextPost ? (
            <>
               <h3 className="text-xl font-semibold mb-2 line-clamp-2">{nextPost.title}</h3>
               <p className="text-blue-100 mb-6 text-sm">
                 Scheduled for {new Date(nextPost.scheduledDate!).toLocaleDateString()} at {new Date(nextPost.scheduledDate!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit'})}
               </p>
               <button 
                 onClick={() => onEditDraft(nextPost.id)}
                 className="bg-white text-primary px-5 py-2 rounded-lg font-semibold text-sm hover:bg-blue-50 transition-colors"
               >
                 Review Post
               </button>
            </>
          ) : (
             <div className="py-4">
               <h3 className="text-xl font-semibold mb-2">Your calendar is clear.</h3>
               <button 
                 onClick={() => onChangeView('ideas')}
                 className="bg-white text-primary px-5 py-2 rounded-lg font-semibold text-sm hover:bg-blue-50 transition-colors mt-2"
               >
                 Find an Idea
               </button>
             </div>
          )}
        </div>
        {/* Abstract Circle Decoration */}
        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white opacity-10 rounded-full blur-2xl"></div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div 
          onClick={() => onChangeView('ideas')}
          className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm cursor-pointer hover:border-primary/30 transition-all group"
        >
          <div className="w-10 h-10 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 rounded-lg flex items-center justify-center mb-3">
            <Lightbulb className="w-5 h-5" />
          </div>
          <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{ideas.length}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wide">Ideas Stored</p>
        </div>

        <div 
          onClick={() => onChangeView('dashboard')} // Keep here for list viewing maybe
          className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm transition-colors"
        >
          <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-lg flex items-center justify-center mb-3">
            <FileText className="w-5 h-5" />
          </div>
          <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">{draftCount}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wide">Active Drafts</p>
        </div>

        <div className="col-span-2 md:col-span-1 bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm flex flex-col justify-center items-start transition-colors">
            <div className="flex items-center justify-between w-full mb-2">
                <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-5 h-5" />
                </div>
                <span className="text-xs text-green-600 dark:text-green-400 font-bold bg-green-50 dark:bg-green-900/30 px-2 py-1 rounded">+12%</span>
            </div>
            <p className="text-slate-800 dark:text-slate-100 font-medium text-sm">Engagement is up this week!</p>
            <button onClick={() => onChangeView('engagement')} className="text-primary dark:text-blue-400 text-xs font-semibold mt-2 hover:underline">View Analytics</button>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button 
                onClick={() => onChangeView('ideas')} 
                className="flex items-center p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:shadow-md transition-all group"
            >
                <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-slate-700 text-blue-500 dark:text-blue-400 flex items-center justify-center mr-4 group-hover:scale-110 transition-transform">
                    <Plus className="w-5 h-5" />
                </div>
                <div className="text-left">
                    <h4 className="font-semibold text-slate-800 dark:text-slate-100">Add New Idea</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Capture your thoughts instantly</p>
                </div>
            </button>
             <button 
                onClick={() => onChangeView('calendar')} 
                className="flex items-center p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:shadow-md transition-all group"
            >
                <div className="w-10 h-10 rounded-full bg-purple-50 dark:bg-slate-700 text-purple-500 dark:text-purple-400 flex items-center justify-center mr-4 group-hover:scale-110 transition-transform">
                    <Calendar className="w-5 h-5" />
                </div>
                <div className="text-left">
                    <h4 className="font-semibold text-slate-800 dark:text-slate-100">View Calendar</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Check your content schedule</p>
                </div>
            </button>
        </div>
      </div>
    </div>
  );
};