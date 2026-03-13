import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Idea, Draft, EngagementLog, ContentStatus, ContentCategory, AppNotification, Platform } from '../types';

interface AppState {
  ideas: Idea[];
  drafts: Draft[];
  engagementLogs: EngagementLog[];
  notifications: AppNotification[];
  addIdea: (idea: Omit<Idea, 'id' | 'createdAt'>) => void;
  updateDraft: (draft: Draft) => void;
  deleteIdea: (id: string) => void;
  deleteDraft: (id: string) => void;
  convertToDraft: (ideaId: string) => string;
  scheduleIdea: (ideaId: string, scheduledDate: number, platform: Platform) => string;
  addEngagementLog: (log: EngagementLog) => void;
  getUpcomingPosts: () => Draft[];
  createDraftFromTemplate: (title: string, content: string, category: ContentCategory, platform: Platform) => string;
  markAllNotificationsAsRead: () => void;
  deleteNotification: (id: string) => void;
  addNotification: (notification: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => void;
}

const AppContext = createContext<AppState | undefined>(undefined);

// Props now include userId to scope data
interface AppProviderProps {
    children: ReactNode;
    userId: string;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children, userId }) => {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [engagementLogs, setEngagementLogs] = useState<EngagementLog[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const STORAGE_KEY = `contentpath_data_${userId}`;

  // --- Persistence Layer ---
  // Load initial data for specific user
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setIdeas(parsed.ideas || []);
        setDrafts(parsed.drafts || []);
        setEngagementLogs(parsed.engagementLogs || []);
        setNotifications(parsed.notifications || []);
      } catch (e) {
        console.error("Failed to parse local storage", e);
      }
    } else {
        // Reset state if no data found for this user (crucial when switching accounts)
        setIdeas([]);
        setDrafts([]);
        setEngagementLogs([]);
        setNotifications([]);
    }
  }, [userId]); // Re-run when userId changes

  // Save data whenever it changes
  useEffect(() => {
    if (!userId) return; 
    const data = { ideas, drafts, engagementLogs, notifications };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [ideas, drafts, engagementLogs, notifications, userId]);

  // --- Job Scheduler (Mocking Backend Jobs) ---
  useEffect(() => {
    const checkReminders = () => {
      const now = Date.now();
      const fifteenMinutes = 15 * 60 * 1000;

      setDrafts(currentDrafts => {
        // Identify drafts needing notification
        const draftsToNotify = currentDrafts.filter(draft => 
          draft.status === ContentStatus.SCHEDULED && 
          draft.scheduledDate && 
          !draft.notified &&
          (draft.scheduledDate - now) > 0 &&
          (draft.scheduledDate - now) <= fifteenMinutes
        );

        if (draftsToNotify.length === 0) return currentDrafts;

        // Generate Notifications
        const newNotifications: AppNotification[] = draftsToNotify.map(draft => {
            // Trigger Browser Notification
            if (Notification.permission === 'granted') {
                new Notification(`Upcoming Post: ${draft.title}`, {
                  body: `Your post is scheduled for ${new Date(draft.scheduledDate!).toLocaleTimeString()}`,
                  icon: '/icon.png' // You might want to add a real icon path
                });
            }

            return {
                id: crypto.randomUUID(),
                title: 'Upcoming Post Reminder',
                message: `"${draft.title}" is scheduled for ${new Date(draft.scheduledDate!).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}.`,
                timestamp: Date.now(),
                read: false,
                type: 'reminder',
                relatedDraftId: draft.id
            };
        });

        // Update Notifications State
        setNotifications(prev => [...newNotifications, ...prev]);

        // Mark drafts as notified
        return currentDrafts.map(d => 
            draftsToNotify.find(n => n.id === d.id) 
            ? { ...d, notified: true } 
            : d
        );
      });
    };

    const interval = setInterval(checkReminders, 60000); 
    return () => clearInterval(interval);
  }, []);

  // --- Backend Logic / CRUD ---

  const validateIdea = (idea: Partial<Idea>) => {
    if (!idea.title || idea.title.trim().length === 0) {
      throw new Error("Title is required");
    }
  };

  const addIdea = (newIdea: Omit<Idea, 'id' | 'createdAt'>) => {
    validateIdea(newIdea);
    const idea: Idea = {
      ...newIdea,
      title: newIdea.title.trim(),
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    };
    setIdeas((prev) => [idea, ...prev]);
  };

  const deleteIdea = (id: string) => {
    setIdeas((prev) => prev.filter(i => i.id !== id));
  };

  const convertToDraft = (ideaId: string): string => {
    const idea = ideas.find(i => i.id === ideaId);
    if (!idea) throw new Error("Idea not found");

    const newDraft: Draft = {
      ...idea,
      content: '',
      lastEdited: Date.now(),
      status: ContentStatus.DRAFT,
    };
    
    setDrafts(prev => [newDraft, ...prev]);
    deleteIdea(ideaId); 
    return newDraft.id;
  };

  const scheduleIdea = (ideaId: string, scheduledDate: number, platform: Platform): string => {
    const idea = ideas.find(i => i.id === ideaId);
    if (!idea) throw new Error("Idea not found");

    const newDraft: Draft = {
      ...idea,
      id: crypto.randomUUID(), // Generate a new ID for the draft so it doesn't conflict with the idea
      content: '',
      lastEdited: Date.now(),
      status: ContentStatus.SCHEDULED,
      scheduledDate,
      platform,
    };
    
    setDrafts(prev => [newDraft, ...prev]);
    // Do not delete idea here to keep it in 'My ideas' tab for reminder purposes
    return newDraft.id;
  };

  const createDraftFromTemplate = (title: string, content: string, category: ContentCategory, platform: Platform): string => {
     const newDraft: Draft = {
      id: crypto.randomUUID(),
      title,
      category,
      tags: ['template', platform.toLowerCase()],
      priority: 'Medium',
      createdAt: Date.now(),
      content,
      lastEdited: Date.now(),
      status: ContentStatus.DRAFT,
      platform, // Set the selected platform
    };
    setDrafts(prev => [newDraft, ...prev]);
    return newDraft.id;
  }

  const updateDraft = (updatedDraft: Draft) => {
    setDrafts(prev => prev.map(d => d.id === updatedDraft.id ? { ...updatedDraft, lastEdited: Date.now() } : d));
  };

  const deleteDraft = (id: string) => {
    setDrafts(prev => prev.filter(d => d.id !== id));
  };

  const addEngagementLog = (log: EngagementLog) => {
    setEngagementLogs(prev => [...prev, log]);
  };

  const getUpcomingPosts = () => {
    const now = Date.now();
    return drafts
      .filter(d => d.status === ContentStatus.SCHEDULED && d.scheduledDate && d.scheduledDate > now)
      .sort((a, b) => (a.scheduledDate || 0) - (b.scheduledDate || 0));
  };

  const markAllNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const addNotification = (notification: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => {
    setNotifications(prev => [{
        ...notification,
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        read: false
    }, ...prev]);
  }

  return (
    <AppContext.Provider value={{
      ideas,
      drafts,
      engagementLogs,
      notifications,
      addIdea,
      updateDraft,
      deleteIdea,
      deleteDraft,
      convertToDraft,
      scheduleIdea,
      addEngagementLog,
      getUpcomingPosts,
      createDraftFromTemplate,
      markAllNotificationsAsRead,
      deleteNotification,
      addNotification
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppStore = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useAppStore must be used within AppProvider");
  return context;
};