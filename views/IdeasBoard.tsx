import React, { useState } from 'react';
import { useAppStore } from '../services/store';
import { IdeaCard } from '../components/IdeaCard';
import { Plus, X, Tag as TagIcon, Sparkles, Loader2, FileText, Linkedin, Twitter, Instagram } from 'lucide-react';
import { ContentCategory, ContentStatus, Platform, Template } from '../types';
import { CATEGORIES, TEMPLATES } from '../constants';
import { generateIdeaSuggestions } from '../services/geminiService';
import { addEventToGoogleCalendar } from '../services/googleCalendarService';

interface IdeasBoardProps {
  onEditDraft: (id: string) => void;
  activeTab: 'my-ideas' | 'drafts' | 'templates';
  onTabChange: (tab: 'my-ideas' | 'drafts' | 'templates') => void;
}

export const IdeasBoard: React.FC<IdeasBoardProps> = ({ onEditDraft, activeTab, onTabChange }) => {
  const { ideas, drafts, addIdea, deleteIdea, deleteDraft, convertToDraft, createDraftFromTemplate, scheduleIdea } = useAppStore();
  const [isModalOpen, setModalOpen] = useState(false);
  
  // Brainstorm Modal State
  const [isBrainstormOpen, setBrainstormOpen] = useState(false);
  const [brainstormTopic, setBrainstormTopic] = useState('');
  const [brainstormCategory, setBrainstormCategory] = useState<ContentCategory>(ContentCategory.THOUGHT_LEADERSHIP);
  const [generatedIdeas, setGeneratedIdeas] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  
  // New Idea State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ContentCategory>(ContentCategory.PERSONAL_STORY);
  const [priority, setPriority] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [tagInput, setTagInput] = useState('');

  const activeDrafts = drafts.filter(d => d.status === ContentStatus.DRAFT);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addIdea({
      title,
      category,
      tags: tagInput.split(',').map(t => t.trim()).filter(Boolean),
      priority,
    });
    setModalOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setTitle('');
    setCategory(ContentCategory.PERSONAL_STORY);
    setPriority('Medium');
    setTagInput('');
  };

  const handleConvert = (id: string) => {
    const draftId = convertToDraft(id);
    // Switch tab to drafts so when user comes back, they are in the right place
    onTabChange('drafts');
    onEditDraft(draftId);
  };

  const handleSchedule = async (id: string, date: number, platform: Platform) => {
    const idea = ideas.find(i => i.id === id);
    if (!idea) return;

    try {
      // Try to add to Google Calendar if connected
      const isConnected = !!localStorage.getItem('google_calendar_tokens');
      if (isConnected) {
        await addEventToGoogleCalendar(idea.title, date, platform);
      }
    } catch (error) {
      console.error("Failed to add to Google Calendar", error);
      // We still schedule it internally even if Google Calendar fails
    }

    scheduleIdea(id, date, platform);
    onTabChange('drafts');
  };

  const handleUseTemplate = (t: Template, platform: Platform) => {
     // Get the platform specific content
     const content = t.content[platform];
     const draftId = createDraftFromTemplate(t.title, content, t.category, platform);
     // Switch tab to drafts so when user comes back, they are in the right place
     onTabChange('drafts');
     onEditDraft(draftId);
  };

  const handleBrainstorm = async () => {
      if(isGenerating) return;
      setIsGenerating(true);
      setGeneratedIdeas([]);
      const ideas = await generateIdeaSuggestions(brainstormTopic, brainstormCategory);
      setGeneratedIdeas(ideas);
      setIsGenerating(false);
  };

  const addBrainstormedIdea = (ideaTitle: string) => {
      addIdea({
          title: ideaTitle,
          category: brainstormCategory,
          tags: ['AI-generated'],
          priority: 'Medium'
      });
      // Remove from list to prevent duplicate adds
      setGeneratedIdeas(prev => prev.filter(i => i !== ideaTitle));
  };

  const getPlatformIcon = (p: Platform) => {
      switch(p) {
          case Platform.LINKEDIN: return <Linkedin className="w-3 h-3" />;
          case Platform.TWITTER: return <Twitter className="w-3 h-3" />;
          case Platform.INSTAGRAM: return <Instagram className="w-3 h-3" />;
      }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Content Ideas</h2>
        <div className="flex gap-2">
            <button
            onClick={() => setBrainstormOpen(true)}
            className="flex items-center gap-2 bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 px-4 py-2 rounded-lg font-medium shadow-sm hover:bg-purple-200 dark:hover:bg-purple-900/70 transition-colors"
            >
                <Sparkles className="w-5 h-5" /> Brainstorm
            </button>
            <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg font-medium shadow-sm hover:bg-blue-600 transition-colors"
            >
                <Plus className="w-5 h-5" /> Add Idea
            </button>
        </div>
      </div>

      <div className="flex gap-4 mb-6 border-b border-slate-200 dark:border-slate-700">
        <button 
           onClick={() => onTabChange('my-ideas')}
           className={`pb-2 px-1 text-sm font-medium transition-colors ${activeTab === 'my-ideas' ? 'text-primary dark:text-blue-400 border-b-2 border-primary dark:border-blue-400' : 'text-slate-500 dark:text-slate-400'}`}
        >
            My Ideas ({ideas.length})
        </button>
        <button 
           onClick={() => onTabChange('drafts')}
           className={`pb-2 px-1 text-sm font-medium transition-colors ${activeTab === 'drafts' ? 'text-primary dark:text-blue-400 border-b-2 border-primary dark:border-blue-400' : 'text-slate-500 dark:text-slate-400'}`}
        >
            Drafts ({activeDrafts.length})
        </button>
        <button 
           onClick={() => onTabChange('templates')}
           className={`pb-2 px-1 text-sm font-medium transition-colors ${activeTab === 'templates' ? 'text-primary dark:text-blue-400 border-b-2 border-primary dark:border-blue-400' : 'text-slate-500 dark:text-slate-400'}`}
        >
            Templates
        </button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar">
        {activeTab === 'my-ideas' && (
             ideas.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {ideas.map((idea) => (
                    <IdeaCard 
                    key={idea.id} 
                    idea={idea} 
                    onConvert={handleConvert} 
                    onDelete={deleteIdea} 
                    onSchedule={handleSchedule}
                    />
                ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center h-64 text-center text-slate-400 dark:text-slate-500">
                    <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
                        <Plus className="w-8 h-8 text-slate-300 dark:text-slate-600" />
                    </div>
                    <p>No ideas yet. Click "Add Idea" to start brainstorming!</p>
                </div>
            )
        )}
        
        {activeTab === 'drafts' && (
             activeDrafts.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {activeDrafts.map((draft) => (
                    <IdeaCard 
                    key={draft.id} 
                    idea={draft} 
                    onConvert={() => onEditDraft(draft.id)} 
                    onDelete={deleteDraft}
                    isDraft={true} 
                    />
                ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center h-64 text-center text-slate-400 dark:text-slate-500">
                    <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
                        <FileText className="w-8 h-8 text-slate-300 dark:text-slate-600" />
                    </div>
                    <p>No drafts in progress. Convert an idea to start writing!</p>
                </div>
            )
        )}

        {activeTab === 'templates' && (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {TEMPLATES.map(t => (
                    <div key={t.id} className="bg-white dark:bg-slate-800 p-5 rounded-xl border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-all flex flex-col h-full">
                        <h3 className="font-semibold text-slate-800 dark:text-slate-100">{t.title}</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 flex-1">{t.description}</p>
                        
                        <div className="space-y-2">
                             <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wide">Use for:</p>
                             <div className="grid grid-cols-3 gap-2">
                                <button 
                                   onClick={() => handleUseTemplate(t, Platform.LINKEDIN)}
                                   className="flex items-center justify-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-700 py-2 rounded-lg hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-900/30 dark:hover:text-blue-400 transition-colors border border-transparent hover:border-blue-200 dark:hover:border-blue-800"
                                >
                                    <Linkedin className="w-3.5 h-3.5" /> LI
                                </button>
                                <button 
                                   onClick={() => handleUseTemplate(t, Platform.TWITTER)}
                                   className="flex items-center justify-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-700 py-2 rounded-lg hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-900/30 dark:hover:text-blue-400 transition-colors border border-transparent hover:border-blue-200 dark:hover:border-blue-800"
                                >
                                    <Twitter className="w-3.5 h-3.5" /> X
                                </button>
                                <button 
                                   onClick={() => handleUseTemplate(t, Platform.INSTAGRAM)}
                                   className="flex items-center justify-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-700 py-2 rounded-lg hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-900/30 dark:hover:text-blue-400 transition-colors border border-transparent hover:border-blue-200 dark:hover:border-blue-800"
                                >
                                    <Instagram className="w-3.5 h-3.5" /> IG
                                </button>
                             </div>
                        </div>
                    </div>
                ))}
             </div>
        )}
      </div>

      {/* Add Idea Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-md shadow-2xl animate-in fade-in zoom-in duration-200 border border-slate-100 dark:border-slate-700">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-slate-700">
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">New Idea</h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Title / Hook</label>
                <input
                  required
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary focus:border-transparent outline-none"
                  placeholder="What's on your mind?"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ContentCategory)}
                    className="w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary outline-none"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Priority</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary outline-none"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Tags (comma separated)</label>
                <div className="relative">
                  <TagIcon className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    className="w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-lg pl-9 pr-3 py-2 focus:ring-2 focus:ring-primary outline-none"
                    placeholder="linkedin, growth, coding..."
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-primary text-white font-semibold py-3 rounded-lg hover:bg-blue-600 transition-colors mt-4"
              >
                Save Idea
              </button>
            </form>
          </div>
        </div>
      )}

      {/* AI Brainstorm Modal */}
      {isBrainstormOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl w-full max-w-lg shadow-2xl animate-in fade-in zoom-in duration-200 flex flex-col max-h-[90vh] border border-slate-100 dark:border-slate-700">
            <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-slate-700">
              <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-purple-500" /> Brainstorm Ideas
              </h3>
              <button onClick={() => setBrainstormOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto no-scrollbar">
                <div className="space-y-4 mb-6">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Topic / Keywords</label>
                        <input
                            type="text"
                            value={brainstormTopic}
                            onChange={(e) => setBrainstormTopic(e.target.value)}
                            className="w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 outline-none"
                            placeholder="e.g. Remote work, React hooks, Mental health..."
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Target Category</label>
                         <select
                            value={brainstormCategory}
                            onChange={(e) => setBrainstormCategory(e.target.value as ContentCategory)}
                            className="w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 outline-none"
                        >
                            {CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>
                    
                    <button 
                        onClick={handleBrainstorm}
                        disabled={isGenerating || !brainstormTopic}
                        className="w-full bg-purple-600 text-white font-semibold py-3 rounded-lg hover:bg-purple-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                        {isGenerating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                        {isGenerating ? 'Generating...' : 'Generate Ideas'}
                    </button>
                </div>

                {generatedIdeas.length > 0 && (
                    <div className="space-y-3">
                        <h4 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Suggestions</h4>
                        {generatedIdeas.map((idea, idx) => (
                            <div key={idx} className="flex gap-3 p-3 bg-slate-50 dark:bg-slate-700/50 border border-slate-100 dark:border-slate-600 rounded-lg group hover:border-purple-200 dark:hover:border-purple-500/50 transition-colors">
                                <p className="flex-1 text-slate-800 dark:text-slate-100 text-sm">{idea}</p>
                                <button 
                                    onClick={() => addBrainstormedIdea(idea)}
                                    className="text-slate-400 hover:text-purple-600 dark:text-slate-500 dark:hover:text-purple-400 p-1"
                                    title="Add to ideas"
                                >
                                    <Plus className="w-5 h-5" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
                 {!isGenerating && generatedIdeas.length === 0 && brainstormTopic && (
                    <div className="text-center text-slate-400 dark:text-slate-500 text-sm py-4">
                        Click Generate to see magic happen.
                    </div>
                 )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};