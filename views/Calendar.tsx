import React from 'react';
import { useAppStore } from '../services/store';
import { ContentStatus } from '../types';
import { ChevronLeft, ChevronRight, Clock } from 'lucide-react';

interface CalendarProps {
    onEditDraft: (id: string) => void;
}

export const CalendarView: React.FC<CalendarProps> = ({ onEditDraft }) => {
    const { drafts } = useAppStore();
    const [currentDate, setCurrentDate] = React.useState(new Date());

    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();

    const monthNames = ["January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];

    const scheduledPosts = drafts.filter(d => d.status === ContentStatus.SCHEDULED && d.scheduledDate);

    const getPostsForDay = (day: number) => {
        return scheduledPosts.filter(p => {
            const d = new Date(p.scheduledDate!);
            return d.getDate() === day && 
                   d.getMonth() === currentDate.getMonth() && 
                   d.getFullYear() === currentDate.getFullYear();
        });
    };

    const changeMonth = (offset: number) => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + offset, 1));
    };

    const renderCalendarDays = () => {
        const days = [];
        // Empty slots for days before start of month
        for (let i = 0; i < firstDayOfMonth; i++) {
            days.push(<div key={`empty-${i}`} className="hidden md:block h-24 bg-slate-50/30 dark:bg-slate-800/30 border border-slate-100/50 dark:border-slate-700/50"></div>);
        }
        
        // Actual days
        for (let d = 1; d <= daysInMonth; d++) {
            const posts = getPostsForDay(d);
            const isToday = new Date().toDateString() === new Date(currentDate.getFullYear(), currentDate.getMonth(), d).toDateString();
            
            days.push(
                <div key={d} className={`min-h-[80px] md:h-24 border border-slate-100 dark:border-slate-700 p-2 relative transition-colors hover:bg-slate-50 dark:hover:bg-slate-800 flex flex-col ${isToday ? 'bg-blue-50/40 dark:bg-blue-900/10 ring-1 ring-inset ring-blue-200 dark:ring-blue-700' : 'bg-white dark:bg-slate-900'}`}>
                    <span className={`text-xs font-semibold rounded-full w-6 h-6 flex items-center justify-center mb-1 ${isToday ? 'bg-primary text-white' : 'text-slate-500 dark:text-slate-400'}`}>
                        {d}
                    </span>
                    <div className="flex-1 space-y-1 overflow-y-auto no-scrollbar">
                        {posts.map(post => (
                            <button 
                                key={post.id}
                                onClick={() => onEditDraft(post.id)}
                                className="w-full text-left bg-blue-100 dark:bg-blue-900/50 hover:bg-blue-200 dark:hover:bg-blue-800/70 text-blue-800 dark:text-blue-200 text-[10px] px-1.5 py-1 rounded truncate transition-colors flex items-center gap-1 group"
                            >
                                <div className="w-1.5 h-1.5 bg-blue-500 dark:bg-blue-400 rounded-full"></div>
                                <span className="truncate">{post.title}</span>
                            </button>
                        ))}
                    </div>
                </div>
            );
        }
        return days;
    };

    return (
        <div className="p-4 md:p-6 max-w-5xl mx-auto h-full flex flex-col">
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 self-start md:self-auto">Content Calendar</h2>
                <div className="flex items-center gap-4 bg-white dark:bg-slate-800 px-4 py-2 rounded-lg shadow-sm border border-slate-200 dark:border-slate-700 w-full md:w-auto justify-between">
                    <button onClick={() => changeMonth(-1)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors"><ChevronLeft className="w-5 h-5 text-slate-600 dark:text-slate-300" /></button>
                    <span className="font-semibold text-slate-800 dark:text-slate-100 select-none">
                        {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                    </span>
                    <button onClick={() => changeMonth(1)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition-colors"><ChevronRight className="w-5 h-5 text-slate-600 dark:text-slate-300" /></button>
                </div>
            </div>

            {/* Calendar Grid Header - Hidden on mobile if preferred, or abbreviated */}
            <div className="grid grid-cols-7 text-center mb-2">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div key={day} className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">{day.slice(0, 3)}</div>
                ))}
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 shadow-sm flex-1 bg-white dark:bg-slate-900">
                {renderCalendarDays()}
            </div>
            
            <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-400 dark:text-slate-500">
                 <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div> Scheduled
                 </div>
                 <div className="flex items-center gap-2">
                    <Clock className="w-3 h-3" /> Auto-reminders enabled
                 </div>
            </div>
        </div>
    );
};