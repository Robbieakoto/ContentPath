import React, { useState } from 'react';
import { useAppStore } from '../services/store';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Plus } from 'lucide-react';
import { EngagementLog, ContentStatus } from '../types';

export const EngagementTracker: React.FC = () => {
    const { drafts, engagementLogs, addEngagementLog } = useAppStore();
    const [isLogging, setIsLogging] = useState(false);
    
    // Simple form state
    const [selectedDraftId, setSelectedDraftId] = useState('');
    const [likes, setLikes] = useState(0);
    const [comments, setComments] = useState(0);
    const [views, setViews] = useState(0);

    const publishedDrafts = drafts.filter(d => d.status === ContentStatus.SCHEDULED || d.status === ContentStatus.PUBLISHED);

    // Prepare chart data
    const chartData = engagementLogs.map(log => ({
        name: new Date(log.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        likes: log.likes,
        views: log.views,
        comments: log.comments
    })).slice(-7); // Last 7 entries

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const log: EngagementLog = {
            id: crypto.randomUUID(),
            draftId: selectedDraftId,
            date: Date.now(),
            likes,
            comments,
            views,
            shares: 0
        };
        addEngagementLog(log);
        setIsLogging(false);
        resetForm();
    };

    const resetForm = () => {
        setLikes(0);
        setComments(0);
        setViews(0);
        setSelectedDraftId('');
    };

    // Calculate totals
    const totalViews = engagementLogs.reduce((acc, curr) => acc + curr.views, 0);
    const totalLikes = engagementLogs.reduce((acc, curr) => acc + curr.likes, 0);

    return (
        <div className="p-6 max-w-5xl mx-auto space-y-8">
            <header className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Engagement Tracker</h2>
                <button 
                    onClick={() => setIsLogging(!isLogging)}
                    className="flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-lg font-medium shadow-sm hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors"
                >
                    <Plus className="w-5 h-5" /> Log Engagement
                </button>
            </header>

            {/* Form for logging */}
            {isLogging && (
                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-md border border-slate-100 dark:border-slate-700 animate-in fade-in slide-in-from-top-4 duration-300">
                    <h3 className="font-semibold mb-4 text-slate-800 dark:text-slate-100">Log Post Performance</h3>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                        <div className="md:col-span-4 lg:col-span-1">
                             <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Select Post</label>
                             <select 
                                required
                                value={selectedDraftId}
                                onChange={e => setSelectedDraftId(e.target.value)}
                                className="w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-lg px-3 py-2 outline-none"
                            >
                                <option value="">Select a post...</option>
                                {publishedDrafts.map(d => (
                                    <option key={d.id} value={d.id}>{d.title}</option>
                                ))}
                             </select>
                        </div>
                        <div>
                             <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Views</label>
                             <input type="number" min="0" value={views} onChange={e => setViews(Number(e.target.value))} className="w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-lg px-3 py-2 outline-none" />
                        </div>
                        <div>
                             <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1">Likes</label>
                             <input type="number" min="0" value={likes} onChange={e => setLikes(Number(e.target.value))} className="w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-lg px-3 py-2 outline-none" />
                        </div>
                        <button type="submit" className="bg-primary text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-600 transition-colors h-[42px]">
                            Save Log
                        </button>
                    </form>
                </div>
            )}

            {/* Stats Cards */}
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm">
                    <p className="text-slate-500 dark:text-slate-400 text-sm mb-1">Total Views</p>
                    <p className="text-3xl font-bold text-slate-800 dark:text-slate-100">{totalViews.toLocaleString()}</p>
                </div>
                <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm">
                    <p className="text-slate-500 dark:text-slate-400 text-sm mb-1">Total Likes</p>
                    <p className="text-3xl font-bold text-slate-800 dark:text-slate-100">{totalLikes.toLocaleString()}</p>
                </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                 <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm h-80">
                    <h3 className="font-semibold text-slate-700 dark:text-slate-200 mb-6">Reach (Views)</h3>
                    {engagementLogs.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" strokeOpacity={0.5} />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                <Line type="monotone" dataKey="views" stroke="#3B82F6" strokeWidth={3} dot={{r: 4}} activeDot={{r: 6}} />
                            </LineChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-full flex items-center justify-center text-slate-400 text-sm">No data yet. Log some engagement!</div>
                    )}
                 </div>

                 <div className="bg-white dark:bg-slate-800 p-6 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm h-80">
                    <h3 className="font-semibold text-slate-700 dark:text-slate-200 mb-6">Engagement (Likes & Comments)</h3>
                    {engagementLogs.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" strokeOpacity={0.5} />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                                <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                                <Bar dataKey="likes" fill="#A855F7" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="comments" fill="#64748B" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                         <div className="h-full flex items-center justify-center text-slate-400 text-sm">No data yet. Log some engagement!</div>
                    )}
                 </div>
            </div>
        </div>
    );
};