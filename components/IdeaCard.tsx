import React, { useState } from 'react';
import { ArrowRight, Trash2, Tag, FileEdit, Calendar } from 'lucide-react';
import { Idea, Platform } from '../types';

interface IdeaCardProps {
  idea: Idea;
  onConvert: (id: string) => void;
  onDelete: (id: string) => void;
  onSchedule?: (id: string, date: number, platform: Platform) => void;
  isDraft?: boolean;
}

export const IdeaCard: React.FC<IdeaCardProps> = ({ idea, onConvert, onDelete, onSchedule, isDraft = false }) => {
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [scheduleDate, setScheduleDate] = useState('');
  const [scheduleTime, setScheduleTime] = useState('');
  const [platform, setPlatform] = useState<Platform>(Platform.LINKEDIN);

  const priorityColor = {
    Low: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
    Medium: 'bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-300',
    High: 'bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-300',
  }[idea.priority];

  const handleSchedule = () => {
    if (!scheduleDate || !scheduleTime || !onSchedule) return;
    const dateObj = new Date(`${scheduleDate}T${scheduleTime}`);
    onSchedule(idea.id, dateObj.getTime(), platform);
    setShowScheduleModal(false);
  };

  return (
    <div className="bg-white dark:bg-slate-800 p-4 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 hover:shadow-md transition-all group">
      <div className="flex justify-between items-start mb-2">
        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${priorityColor}`}>
          {idea.priority}
        </span>
        <button 
          onClick={(e) => { e.stopPropagation(); onDelete(idea.id); }} 
          className="text-slate-300 dark:text-slate-600 hover:text-red-500 dark:hover:text-red-400 transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
      <h3 className="font-semibold text-lg text-slate-800 dark:text-slate-100 mb-1 line-clamp-2">{idea.title}</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">{idea.category}</p>
      
      {idea.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-4">
          {idea.tags.map((tag, i) => (
             <span key={i} className="flex items-center text-xs text-slate-400 dark:text-slate-500 bg-slate-50 dark:bg-slate-700/50 px-1.5 py-0.5 rounded">
               <Tag className="w-3 h-3 mr-1" /> {tag}
             </span>
          ))}
        </div>
      )}

      <div className="flex gap-2 mt-2">
        <button
          onClick={() => onConvert(idea.id)}
          className={`flex-1 flex items-center justify-center gap-2 text-sm font-medium py-2 rounded-lg transition-colors border ${
              isDraft 
              ? 'bg-blue-600 text-white hover:bg-blue-700 border-transparent' 
              : 'bg-slate-50 dark:bg-slate-700 hover:bg-primary hover:text-white dark:hover:bg-primary dark:hover:text-white text-primary dark:text-blue-300 border-primary/20 dark:border-blue-500/20 hover:border-transparent'
          }`}
        >
          {isDraft ? (
              <>Continue Editing <FileEdit className="w-4 h-4" /></>
          ) : (
              <>Draft Content <ArrowRight className="w-4 h-4" /></>
          )}
        </button>
        
        {!isDraft && onSchedule && (
          <button
            onClick={() => setShowScheduleModal(true)}
            className="flex items-center justify-center p-2 rounded-lg transition-colors border bg-slate-50 dark:bg-slate-700 hover:bg-primary hover:text-white dark:hover:bg-primary dark:hover:text-white text-primary dark:text-blue-300 border-primary/20 dark:border-blue-500/20 hover:border-transparent"
            title="Schedule Idea"
          >
            <Calendar className="w-4 h-4" />
          </button>
        )}
      </div>

      {showScheduleModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl p-6 max-w-sm w-full">
            <h3 className="text-lg font-bold mb-4 text-slate-800 dark:text-slate-100">Schedule Idea</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Date</label>
                <input 
                  type="date" 
                  value={scheduleDate}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  className="w-full p-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Time</label>
                <input 
                  type="time" 
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                  className="w-full p-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Platform</label>
                <select 
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value as Platform)}
                  className="w-full p-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                >
                  {Object.values(Platform).map(p => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2 pt-2">
                <button 
                  onClick={() => setShowScheduleModal(false)}
                  className="flex-1 py-2 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSchedule}
                  disabled={!scheduleDate || !scheduleTime}
                  className="flex-1 py-2 rounded-lg bg-primary text-white font-medium disabled:opacity-50"
                >
                  Schedule
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};