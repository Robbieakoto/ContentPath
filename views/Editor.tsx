import React, { useState, useEffect, useRef } from 'react';
import { useAppStore } from '../services/store';
import { generateContentSuggestion, AiModificationType } from '../services/geminiService';
import { ContentStatus, Platform, Draft } from '../types';
import { Save, Calendar as CalendarIcon, Wand2, X, ChevronLeft, Send, Check, Trash2, Bold, Italic, List, Hash, Quote, Eye, EyeOff, Loader2, Sparkles, MoveRight, AlignLeft, Scissors, Briefcase, Coffee, Zap } from 'lucide-react';
import { PLATFORMS } from '../constants';

interface EditorProps {
  draftId: string;
  onClose: () => void;
}

export const Editor: React.FC<EditorProps> = ({ draftId, onClose }) => {
  const { drafts, updateDraft, deleteDraft } = useAppStore();
  const [draft, setDraft] = useState<Draft | undefined>(undefined);
  const [content, setContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [initialized, setInitialized] = useState(false);
  
  // Editor State
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  
  // AI State
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  const [showAiMenu, setShowAiMenu] = useState(false);
  const [selectedTextRange, setSelectedTextRange] = useState<{start: number, end: number} | null>(null);

  // Scheduling State
  const [showSchedule, setShowSchedule] = useState(false);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [platform, setPlatform] = useState<Platform>(Platform.LINKEDIN);

  // Load draft data when available
  useEffect(() => {
    const foundDraft = drafts.find(d => d.id === draftId);
    if (foundDraft && !initialized) {
      setDraft(foundDraft);
      setContent(foundDraft.content || '');
      
      if (foundDraft.scheduledDate) {
        const d = new Date(foundDraft.scheduledDate);
        setDate(d.toISOString().split('T')[0]);
        setTime(d.toTimeString().slice(0, 5));
      }
      if (foundDraft.platform) {
        setPlatform(foundDraft.platform);
      }
      setInitialized(true);
    } else if (foundDraft && initialized) {
        setDraft(foundDraft);
    }
  }, [draftId, drafts, initialized]);

  const handleSave = () => {
    if (!draft) return;
    setIsSaving(true);
    const updated = { ...draft, content, status: ContentStatus.DRAFT };
    updateDraft(updated);
    setTimeout(() => setIsSaving(false), 500);
  };

  const handleBack = () => {
    if (draft) {
      updateDraft({ ...draft, content, status: ContentStatus.DRAFT });
    }
    onClose();
  };

  const handleDiscard = () => {
    if (window.confirm("Are you sure you want to discard this draft? This action cannot be undone.")) {
      deleteDraft(draftId);
      onClose();
    }
  };

  const handleSchedule = () => {
    if (!draft || !date || !time) return;
    const scheduledDateTime = new Date(`${date}T${time}`).getTime();
    
    updateDraft({
      ...draft,
      content,
      status: ContentStatus.SCHEDULED,
      scheduledDate: scheduledDateTime,
      platform
    });
    setShowSchedule(false);
    onClose();
  };

  // --- AI Handler ---
  const handleAiAction = async (type: AiModificationType) => {
    // Determine input text: either selection or full content
    let textToModify = content;
    const textarea = textareaRef.current;
    
    if (textarea && textarea.selectionStart !== textarea.selectionEnd) {
        textToModify = content.substring(textarea.selectionStart, textarea.selectionEnd);
        setSelectedTextRange({ start: textarea.selectionStart, end: textarea.selectionEnd });
    } else {
        setSelectedTextRange(null);
    }

    if (!textToModify.trim()) return;

    setShowAiMenu(false);
    setIsAiLoading(true);
    const suggestion = await generateContentSuggestion(textToModify, type);
    setAiSuggestion(suggestion);
    setIsAiLoading(false);
  };

  const applySuggestion = (action: 'replace' | 'append') => {
      if (!aiSuggestion) return;
      
      const cleanText = aiSuggestion.replace(/^Here is the improved version:|^Suggestion:/i, '').trim();
      
      if (selectedTextRange && action === 'replace') {
          // Replace only the selected part
          const before = content.substring(0, selectedTextRange.start);
          const after = content.substring(selectedTextRange.end);
          setContent(`${before}${cleanText}${after}`);
      } else if (action === 'replace') {
          // Replace all
          setContent(cleanText);
      } else {
          // Append
          setContent(prev => prev + '\n\n' + cleanText);
      }
      
      setAiSuggestion(null);
      setSelectedTextRange(null);
  };

  // --- Formatting Logic ---
  const insertFormat = (startTag: string, endTag: string = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = content;
    const before = text.substring(0, start);
    const selected = text.substring(start, end);
    const after = text.substring(end);

    const newText = `${before}${startTag}${selected}${endTag}${after}`;
    setContent(newText);
    
    setTimeout(() => {
        if(textareaRef.current) {
            textareaRef.current.focus();
            textareaRef.current.selectionStart = start + startTag.length;
            textareaRef.current.selectionEnd = end + startTag.length;
        }
    }, 0);
  };

  const renderPreview = () => {
    if (!content) return <p className="text-slate-400 italic">Nothing to preview yet.</p>;

    return content.split('\n').map((line, i) => {
        if (!line) return <br key={i} />;
        if (line.startsWith('# ')) return <h1 key={i} className="text-2xl font-bold mb-3">{line.replace('# ', '')}</h1>;
        if (line.startsWith('## ')) return <h2 key={i} className="text-xl font-bold mb-2">{line.replace('## ', '')}</h2>;
        if (line.startsWith('- ')) return <li key={i} className="ml-4 list-disc mb-1">{line.replace('- ', '')}</li>;
        if (line.startsWith('> ')) return <blockquote key={i} className="border-l-4 border-slate-300 dark:border-slate-600 pl-4 italic my-3 text-slate-600 dark:text-slate-400">{line.replace('> ', '')}</blockquote>;
        
        const parts = line.split(/(\*\*.*?\*\*)/g);
        return (
            <p key={i} className="mb-2 min-h-[1.5em] leading-relaxed">
                {parts.map((part, idx) => {
                    if (part.startsWith('**') && part.endsWith('**')) {
                        return <strong key={idx}>{part.slice(2, -2)}</strong>;
                    }
                    return part;
                })}
            </p>
        );
    });
  };

  if (!draft) {
    return (
        <div className="flex flex-col h-full items-center justify-center bg-white dark:bg-slate-900 text-slate-500">
            <Loader2 className="w-8 h-8 animate-spin mb-2 text-primary" />
            <p>Loading Draft...</p>
        </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 relative transition-colors duration-300">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 z-10">
        <button 
            onClick={handleBack} 
            className="flex items-center gap-1 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors px-2 py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <ChevronLeft className="w-5 h-5" />
          <span className="font-medium">Back</span>
        </button>
        
        <div className="flex flex-col items-center">
             <h2 className="font-semibold text-slate-800 dark:text-slate-100 max-w-[120px] md:max-w-md truncate">{draft.title}</h2>
             <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">
                 {isSaving ? 'Saving...' : draft.status}
             </span>
        </div>

        <div className="flex gap-2">
            <button onClick={handleDiscard} className="p-2 text-slate-600 dark:text-slate-300 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors" title="Discard Draft">
                <Trash2 className="w-5 h-5" />
            </button>
            <button onClick={handleSave} className="p-2 text-slate-600 dark:text-slate-300 hover:text-primary dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors" title="Save Draft">
                <Save className="w-5 h-5" />
            </button>
            <button onClick={() => setShowSchedule(true)} className="flex items-center gap-2 px-3 py-2 bg-primary/10 text-primary dark:bg-primary/20 dark:text-blue-300 hover:bg-primary/20 dark:hover:bg-primary/30 rounded-lg font-medium text-sm transition-colors" title="Schedule Post">
                <CalendarIcon className="w-4 h-4" /> <span className="hidden sm:inline">Schedule</span>
            </button>
        </div>
      </div>

      {/* Editor Toolbar */}
      <div className="flex items-center gap-1 px-4 py-2 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 overflow-x-auto no-scrollbar">
          <button onClick={() => insertFormat('**', '**')} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-600 dark:text-slate-300" title="Bold">
              <Bold className="w-4 h-4" />
          </button>
          <button onClick={() => insertFormat('_', '_')} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-600 dark:text-slate-300" title="Italic">
              <Italic className="w-4 h-4" />
          </button>
          <div className="w-px h-4 bg-slate-300 dark:bg-slate-700 mx-1"></div>
          <button onClick={() => insertFormat('# ')} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-600 dark:text-slate-300" title="Heading">
              <Hash className="w-4 h-4" />
          </button>
          <button onClick={() => insertFormat('- ')} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-600 dark:text-slate-300" title="Bullet List">
              <List className="w-4 h-4" />
          </button>
          <button onClick={() => insertFormat('> ')} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded text-slate-600 dark:text-slate-300" title="Quote">
              <Quote className="w-4 h-4" />
          </button>
          
          <div className="flex-1"></div>
          
          <button 
            onClick={() => setIsPreviewMode(!isPreviewMode)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${isPreviewMode ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' : 'hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400'}`}
          >
              {isPreviewMode ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
              {isPreviewMode ? 'Preview' : 'Edit'}
          </button>
      </div>

      {/* Main Editor Area */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden relative">
        <div className="flex-1 h-full relative">
            {isPreviewMode ? (
                <div className="w-full h-full p-6 overflow-y-auto bg-slate-50 dark:bg-slate-900/50 text-slate-800 dark:text-slate-200 prose dark:prose-invert max-w-none">
                    {renderPreview()}
                </div>
            ) : (
                <textarea
                    ref={textareaRef}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Start writing your masterpiece..."
                    className="w-full h-full p-6 resize-none outline-none text-lg text-slate-700 dark:text-slate-200 leading-relaxed placeholder:text-slate-300 dark:placeholder:text-slate-600 bg-transparent font-sans"
                />
            )}
            
            {/* AI Tools Button & Menu */}
            {!isPreviewMode && (
                <div className="absolute bottom-6 right-6 md:bottom-8 md:right-8 flex flex-col items-end gap-2 z-20">
                    {showAiMenu && (
                         <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 p-2 min-w-[200px] mb-2 animate-in slide-in-from-bottom-5 fade-in zoom-in-95 duration-200">
                             <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 py-1 mb-1">
                                 {textareaRef.current && textareaRef.current.selectionStart !== textareaRef.current.selectionEnd ? 'Edit Selection' : 'Edit Draft'}
                             </div>
                             
                             <button onClick={() => handleAiAction('grammar')} className="w-full flex items-center gap-2 text-left px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg">
                                 <Check className="w-4 h-4 text-green-500" /> Fix Grammar
                             </button>
                             <button onClick={() => handleAiAction('shorten')} className="w-full flex items-center gap-2 text-left px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg">
                                 <Scissors className="w-4 h-4 text-orange-500" /> Shorten
                             </button>
                             <button onClick={() => handleAiAction('expand')} className="w-full flex items-center gap-2 text-left px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg">
                                 <AlignLeft className="w-4 h-4 text-blue-500" /> Expand
                             </button>
                             <button onClick={() => handleAiAction('tone_pro')} className="w-full flex items-center gap-2 text-left px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg">
                                 <Briefcase className="w-4 h-4 text-slate-500" /> Make Professional
                             </button>
                             <button onClick={() => handleAiAction('tone_casual')} className="w-full flex items-center gap-2 text-left px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg">
                                 <Coffee className="w-4 h-4 text-yellow-600" /> Make Casual
                             </button>
                             <button onClick={() => handleAiAction('hook')} className="w-full flex items-center gap-2 text-left px-3 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg border-t border-slate-100 dark:border-slate-700 mt-1">
                                 <Zap className="w-4 h-4 text-purple-500" /> Generate Hook
                             </button>
                         </div>
                    )}

                    <button 
                        onClick={() => setShowAiMenu(!showAiMenu)}
                        disabled={isAiLoading || !content}
                        className="bg-gradient-to-r from-accent to-purple-600 text-white p-3 rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        title="AI Tools"
                    >
                        {isAiLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Wand2 className="w-6 h-6" />}
                    </button>
                </div>
            )}
        </div>

        {/* AI Result Sidebar */}
        {aiSuggestion && (
          <div className="w-full md:w-80 bg-slate-50 dark:bg-slate-800 border-l border-slate-200 dark:border-slate-700 p-4 overflow-y-auto animate-in slide-in-from-right duration-300 absolute md:relative bottom-0 h-3/4 md:h-full shadow-2xl md:shadow-none z-30 flex flex-col">
            <div className="flex justify-between items-center mb-4 shrink-0">
               <h3 className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                   <Sparkles className="w-4 h-4 text-accent" /> AI Suggestion
               </h3>
               <button onClick={() => setAiSuggestion(null)}><X className="w-4 h-4 text-slate-400 dark:text-slate-500" /></button>
            </div>
            
            <div className="flex-1 overflow-y-auto bg-white dark:bg-slate-700 p-4 rounded-lg border border-slate-200 dark:border-slate-600 text-sm text-slate-600 dark:text-slate-200 mb-4 shadow-sm whitespace-pre-wrap leading-relaxed">
                {aiSuggestion}
            </div>
            
            <div className="flex flex-col gap-2 shrink-0">
                <button 
                    onClick={() => applySuggestion('replace')}
                    className="w-full flex items-center justify-center gap-2 bg-slate-800 dark:bg-slate-600 text-white py-2.5 rounded-lg text-sm font-medium hover:bg-slate-900 dark:hover:bg-slate-500 transition-colors"
                >
                    <Check className="w-4 h-4" /> 
                    {selectedTextRange ? 'Replace Selection' : 'Replace All'}
                </button>
                <button 
                    onClick={() => applySuggestion('append')}
                    className="w-full flex items-center justify-center gap-2 bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600 py-2.5 rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors"
                >
                    <MoveRight className="w-4 h-4" /> Insert Below
                </button>
            </div>
          </div>
        )}
      </div>

      {/* Schedule Modal Overlay */}
      {showSchedule && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-end md:items-center justify-center backdrop-blur-sm">
            <div className="bg-white dark:bg-slate-800 w-full md:w-[400px] rounded-t-2xl md:rounded-2xl p-6 shadow-2xl animate-in slide-in-from-bottom duration-300 border border-slate-100 dark:border-slate-700">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">Schedule Post</h3>
                    <button onClick={() => setShowSchedule(false)}><X className="w-5 h-5 text-slate-400" /></button>
                </div>
                
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Date</label>
                        <input 
                           type="date" 
                           value={date} 
                           onChange={e => setDate(e.target.value)}
                           className="w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-lg px-3 py-2 outline-none focus:border-primary focus:ring-1 focus:ring-primary" 
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Time</label>
                        <input 
                           type="time" 
                           value={time}
                           onChange={e => setTime(e.target.value)} 
                           className="w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-lg px-3 py-2 outline-none focus:border-primary focus:ring-1 focus:ring-primary" 
                        />
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">Platform</label>
                        <div className="flex gap-2">
                            {PLATFORMS.map(p => (
                                <button
                                    key={p}
                                    onClick={() => setPlatform(p)}
                                    className={`flex-1 py-2 text-sm rounded-lg border transition-colors ${platform === p ? 'bg-blue-50 dark:bg-slate-700 border-primary dark:border-blue-400 text-primary dark:text-blue-400 font-medium' : 'border-slate-200 dark:border-slate-600 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50'}`}
                                >
                                    {p}
                                </button>
                            ))}
                        </div>
                    </div>

                    <button 
                        onClick={handleSchedule}
                        disabled={!date || !time}
                        className="w-full bg-primary text-white font-bold py-3 rounded-xl mt-4 hover:bg-blue-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg shadow-blue-200 dark:shadow-none"
                    >
                        <Send className="w-4 h-4" /> Confirm Schedule
                    </button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};