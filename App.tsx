import React, { useState, useEffect } from 'react';
import { AppProvider } from './services/store';
import { AuthProvider, useAuth } from './services/auth';
import { ThemeProvider, useTheme } from './services/theme';
import { Layout } from './components/Layout';
import { Dashboard } from './views/Dashboard';
import { IdeasBoard } from './views/IdeasBoard';
import { Editor } from './views/Editor';
import { CalendarView } from './views/Calendar';
import { EngagementTracker } from './views/Engagement';
import { AuthView } from './views/Auth';
import { Settings, LogOut, User as UserIcon, Moon, Sun, Calendar } from 'lucide-react';

const SettingsView = () => {
    const { user, logout } = useAuth();
    const { isDarkMode, toggleTheme } = useTheme();
    const [isGoogleConnected, setIsGoogleConnected] = useState(!!localStorage.getItem('google_calendar_tokens'));

    const handleConnectGoogle = async () => {
        try {
            const redirectUri = `${window.location.origin}/api/auth/google/callback`;
            const response = await fetch(`/api/auth/google/url?redirect_uri=${encodeURIComponent(redirectUri)}`);
            if (!response.ok) throw new Error('Failed to get auth URL');
            const { url } = await response.json();

            const authWindow = window.open(url, 'oauth_popup', 'width=600,height=700');
            if (!authWindow) {
                alert('Please allow popups for this site to connect your account.');
            }
        } catch (error) {
            console.error('OAuth error:', error);
            alert('Failed to initiate Google Calendar connection.');
        }
    };

    const handleDisconnectGoogle = () => {
        localStorage.removeItem('google_calendar_tokens');
        setIsGoogleConnected(false);
    };

    useEffect(() => {
        const handleMessage = (event: MessageEvent) => {
            if (!event.origin.endsWith('.run.app') && !event.origin.includes('localhost')) {
                return;
            }
            if (event.data?.type === 'GOOGLE_AUTH_SUCCESS') {
                localStorage.setItem('google_calendar_tokens', JSON.stringify(event.data.tokens));
                setIsGoogleConnected(true);
            }
        };
        window.addEventListener('message', handleMessage);
        return () => window.removeEventListener('message', handleMessage);
    }, []);
    
    return (
        <div className="p-6 max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold mb-6 text-slate-800 dark:text-slate-100">Settings</h2>
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 p-6">
                <div className="flex items-center gap-4 mb-6">
                    <div className="w-16 h-16 bg-blue-50 dark:bg-slate-700 rounded-full flex items-center justify-center text-primary dark:text-blue-400">
                        <UserIcon className="w-8 h-8" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-lg text-slate-800 dark:text-slate-100">{user?.name}</h3>
                        <p className="text-slate-500 dark:text-slate-400 text-sm">{user?.email}</p>
                    </div>
                </div>
                <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                        <span className="text-slate-700 dark:text-slate-200 font-medium">Email Notifications</span>
                        <div className="w-10 h-6 bg-primary rounded-full relative cursor-pointer">
                            <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                        </div>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                        <span className="text-slate-700 dark:text-slate-200 font-medium flex items-center gap-2">
                            {isDarkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                            Dark Mode
                        </span>
                        <button 
                            onClick={toggleTheme}
                            className={`w-12 h-6 rounded-full relative transition-colors duration-300 ${isDarkMode ? 'bg-primary' : 'bg-slate-300'}`}
                        >
                            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-300 ${isDarkMode ? 'left-7' : 'left-1'}`}></div>
                        </button>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                        <span className="text-slate-700 dark:text-slate-200 font-medium flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            Google Calendar
                        </span>
                        {isGoogleConnected ? (
                            <button 
                                onClick={handleDisconnectGoogle}
                                className="px-4 py-1.5 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40 rounded-lg transition-colors"
                            >
                                Disconnect
                            </button>
                        ) : (
                            <button 
                                onClick={handleConnectGoogle}
                                className="px-4 py-1.5 text-sm font-medium text-primary bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-900/40 rounded-lg transition-colors"
                            >
                                Connect
                            </button>
                        )}
                    </div>
                    
                    <button 
                        onClick={logout}
                        className="w-full flex items-center justify-center gap-2 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/40 p-3 rounded-lg font-medium transition-colors mt-6"
                    >
                        <LogOut className="w-5 h-5" /> Sign Out
                    </button>

                    <div className="p-4 border-t border-slate-100 dark:border-slate-700 mt-4 text-center text-sm text-slate-400">
                        ContentPath Version 1.1.0
                    </div>
                </div>
            </div>
        </div>
    );
};

const AppContent: React.FC = () => {
  const { user, isLoading } = useAuth();
  
  // Initialize activeView based on URL path
  const initialView = window.location.pathname.replace('/', '') || 'dashboard';
  const [activeView, setActiveView] = useState(
    ['dashboard', 'ideas', 'calendar', 'engagement', 'settings'].includes(initialView) 
      ? initialView 
      : 'dashboard'
  );
  
  const [editingDraftId, setEditingDraftId] = useState<string | null>(null);
  
  // Update URL when view changes
  useEffect(() => {
    if (user && !editingDraftId) {
      window.history.pushState({}, '', `/${activeView}`);
    }
  }, [activeView, user, editingDraftId]);
  
  // State for IdeasBoard tab persistence
  const [ideasTab, setIdeasTab] = useState<'my-ideas' | 'drafts' | 'templates'>('my-ideas');

  useEffect(() => {
    // Request notification permission on app load if logged in
    if (user && "Notification" in window && Notification.permission !== "granted") {
        Notification.requestPermission();
    }
  }, [user]);

  if (isLoading) {
    return (
        <div className="h-screen w-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
    );
  }

  if (!user) {
      return <AuthView />;
  }

  const handleEditDraft = (id: string) => {
    setEditingDraftId(id);
  };

  const handleCloseEditor = () => {
    setEditingDraftId(null);
  };

  return (
    // Keying AppProvider by user.id forces a full remount of the store when user changes
    // Important: We wrap the entire content here so AppProvider doesn't unmount/remount 
    // when switching between Editor and Layout
    <AppProvider userId={user.id} key={user.id}>
        {editingDraftId ? (
             <Editor draftId={editingDraftId} onClose={handleCloseEditor} />
        ) : (
            <Layout activeView={activeView} onChangeView={setActiveView}>
                {activeView === 'dashboard' && <Dashboard onChangeView={setActiveView} onEditDraft={handleEditDraft} />}
                {activeView === 'ideas' && (
                    <IdeasBoard 
                        onEditDraft={handleEditDraft} 
                        activeTab={ideasTab} 
                        onTabChange={setIdeasTab} 
                    />
                )}
                {activeView === 'calendar' && <CalendarView onEditDraft={handleEditDraft} />}
                {activeView === 'engagement' && <EngagementTracker />}
                {activeView === 'settings' && <SettingsView />}
            </Layout>
        )}
    </AppProvider>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </AuthProvider>
  );
}