import React from 'react';
import { ArrowRight, Trash2, Tag, FileEdit } from 'lucide-react';
import { Idea } from '../types';

interface IdeaCardProps {
  idea: Idea;
  onConvert: (id: string) => void;
  onDelete: (id: string) => void;
  isDraft?: boolean;
}

export const IdeaCard: React.FC<IdeaCardProps> = ({ idea, onConvert, onDelete, isDraft = false }) => {
  const priorityColor = {
    Low: 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300',
    Medium: 'bg-blue-100 text-blue-600 dark:bg-blue-900/50 dark:text-blue-300',
    High: 'bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-300',
  }[idea.priority];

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

      <button
        onClick={() => onConvert(idea.id)}
        className={`w-full mt-2 flex items-center justify-center gap-2 text-sm font-medium py-2 rounded-lg transition-colors border ${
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
    </div>
  );
};