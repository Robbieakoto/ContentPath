export enum ContentStatus {
  IDEA = 'IDEA',
  DRAFT = 'DRAFT',
  SCHEDULED = 'SCHEDULED',
  PUBLISHED = 'PUBLISHED',
}

export enum ContentCategory {
  PERSONAL_STORY = 'Personal Story',
  EDUCATIONAL = 'Educational Tip',
  CAREER = 'Career Advice',
  PROJECT = 'Project Launch / Update',
  THOUGHT_LEADERSHIP = 'Thought Leadership',
  TECHNICAL = 'Technical Deep Dive',
  EVENT = 'Event Wrap-up',
  CASE_STUDY = 'Case Study',
  NEWS = 'Industry News',
  CELEBRATION = 'Milestone Celebration',
  POLL = 'Poll / Question',
  HIRING = 'Hiring Announcement',
  HUMOR = 'Humor / Meme'
}

export enum Platform {
  LINKEDIN = 'LinkedIn',
  TWITTER = 'Twitter',
  INSTAGRAM = 'Instagram',
}

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Idea {
  id: string;
  title: string;
  category: ContentCategory;
  tags: string[];
  priority: 'Low' | 'Medium' | 'High';
  createdAt: number;
}

export interface Draft extends Idea {
  content: string;
  lastEdited: number;
  status: ContentStatus;
  scheduledDate?: number; // timestamp
  platform?: Platform;
  notified?: boolean; // Track if reminder has been sent
}

export interface EngagementLog {
  id: string;
  draftId: string;
  date: number;
  likes: number;
  comments: number;
  views: number;
  shares: number;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
  type: 'info' | 'reminder' | 'success';
  relatedDraftId?: string;
}

export interface Template {
  id: string;
  title: string;
  description: string;
  category: ContentCategory;
  content: Record<Platform, string>;
}

export interface UserSettings {
  name: string;
  email: string;
  notificationsEnabled: boolean;
}