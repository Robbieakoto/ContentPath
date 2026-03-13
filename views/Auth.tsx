import React, { useState, useEffect } from 'react';
import { useAuth } from '../services/auth';
import { FileEdit, Loader2, ArrowRight, KeyRound, ChevronLeft, Mail, X, ExternalLink } from 'lucide-react';
import { generateWelcomeEmail } from '../utils/emailTemplates';

// --- Mock Email Components for Demo Purposes ---

const EmailPreviewModal: React.FC<{ html: string; onClose: () => void }> = ({ html, onClose }) => {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b border-gray-100 bg-gray-50">
          <div className="flex items-center gap-2">
             <div className="bg-blue-100 p-2 rounded-full text-blue-600">
                 <Mail className="w-5 h-5" />
             </div>
             <div>
                 <h3 className="font-bold text-gray-800">Inbox (Simulation)</h3>
                 <p className="text-xs text-gray-500">From: ContentPath Team</p>
             </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto bg-gray-100 p-4">
            <div className="bg-white shadow-sm mx-auto max-w-[600px] min-h-[400px]">
                {/* Safe render of HTML email for preview */}
                <iframe 
                    title="email-preview"
                    srcDoc={html}
                    className="w-full h-[600px] border-none"
                />
            </div>
        </div>
      </div>
    </div>
  );
};

const MockEmailNotification: React.FC<{ title: string; onOpen: () => void; onClose: () => void }> = ({ title, onOpen, onClose }) => {
    return (
        <div className="fixed top-4 right-4 z-50 bg-white dark:bg-slate-800 shadow-2xl rounded-lg overflow-hidden border-l-4 border-blue-500 w-80 animate-slide-in">
            <div className="p-4">
                <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-blue-500" />
                        <span className="font-bold text-sm text-slate-800 dark:text-slate-100">New Email</span>
                    </div>
                    <span className="text-[10px] text-slate-400">Now</span>
                </div>
                <h4 className="font-semibold text-sm text-slate-700 dark:text-slate-200 mb-1">{title}</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">Welcome to ContentPath! We are thrilled to have you...</p>
                
                <div className="flex gap-2">
                    <button 
                        onClick={onOpen}
                        className="flex-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-semibold py-1.5 rounded hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors"
                    >
                        View Email
                    </button>
                    <button 
                        onClick={onClose}
                        className="px-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 text-xs font-medium"
                    >
                        Dismiss
                    </button>
                </div>
            </div>
        </div>
    );
};

export const AuthView: React.FC = () => {
  const { login, signup, forgotPassword, resetPassword } = useAuth();
  
  // View Modes: 'login', 'signup', 'forgot_email', 'forgot_reset'
  const [viewMode, setViewMode] = useState<'login' | 'signup' | 'forgot_email' | 'forgot_reset'>('login');
  
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Reset Password Specific State
  const [resetCode, setResetCode] = useState('');

  // Email Simulation State
  const [mockEmail, setMockEmail] = useState<{subject: string, html: string} | null>(null);
  const [showEmailModal, setShowEmailModal] = useState(false);

  const validatePassword = (password: string): string | null => {
    if (password.length < 8) return "Password must be at least 8 characters long.";
    if (!/[A-Z]/.test(password)) return "Password must contain at least one uppercase letter.";
    if (!/[a-z]/.test(password)) return "Password must contain at least one lowercase letter.";
    if (!/[0-9]/.test(password)) return "Password must contain at least one number.";
    if (!/[^A-Za-z0-9]/.test(password)) return "Password must contain at least one special character.";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setIsLoading(true);

    try {
      if (viewMode === 'signup' || viewMode === 'forgot_reset') {
        const passwordError = validatePassword(password);
        if (passwordError) {
          setError(passwordError);
          setIsLoading(false);
          return;
        }
      }

      if (viewMode === 'login') {
        await login(email, password);
      } else if (viewMode === 'signup') {
        // 1. Create User
        await signup(name, email, password);
        
        // 2. Generate and Send Email
        const appUrl = window.location.origin;
        const html = generateWelcomeEmail(name, appUrl);
        
        try {
          await fetch('/api/auth/send-welcome-email', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, name, html }),
          });
        } catch (e) {
          console.error("Failed to send welcome email", e);
        }

        setSuccessMsg(`Account created! We've sent a welcome email to ${email}. Please log in.`);
        
        // Switch to login mode but keep email filled
        setViewMode('login');
        setPassword('');
      } else if (viewMode === 'forgot_email') {
        const exists = await forgotPassword(email);
        if (exists) {
            setSuccessMsg(`We've sent a verification code to ${email}.`);
            setViewMode('forgot_reset');
        } else {
            setError("No account found with that email address.");
        }
      } else if (viewMode === 'forgot_reset') {
        await resetPassword(email, resetCode, password);
        setSuccessMsg("Password updated successfully! Please log in.");
        setTimeout(() => {
            setViewMode('login');
            setPassword('');
            setResetCode('');
            setSuccessMsg('');
        }, 2000);
      }
    } catch (err: any) {
      setError(err.message || "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const switchMode = (mode: 'login' | 'signup' | 'forgot_email') => {
      setViewMode(mode);
      setError('');
      setSuccessMsg('');
      setPassword('');
      setResetCode('');
  };

  const renderFormContent = () => {
      switch (viewMode) {
          case 'login':
              return (
                <>
                   <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
                        <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                        placeholder="jane@example.com"
                        />
                    </div>
                    <div>
                        <div className="flex justify-between mb-1">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Password</label>
                            <button type="button" onClick={() => switchMode('forgot_email')} className="text-sm text-primary dark:text-blue-400 hover:underline">Forgot?</button>
                        </div>
                        <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                        placeholder="••••••••"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-primary text-white font-bold py-3 rounded-xl mt-6 hover:bg-blue-600 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-blue-200 dark:shadow-none"
                    >
                        {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Sign In <ArrowRight className="w-5 h-5" /></>}
                    </button>
                    <div className="mt-8 text-center">
                        <p className="text-slate-500 dark:text-slate-400 text-sm">
                            Don't have an account?{' '}
                            <button type="button" onClick={() => switchMode('signup')} className="text-primary dark:text-blue-400 font-semibold hover:underline">Sign up</button>
                        </p>
                    </div>
                </>
              );
        
        case 'signup':
             return (
                <>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
                        <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                            placeholder="Jane Doe"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
                        <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                        placeholder="jane@example.com"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Password</label>
                        <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                        placeholder="••••••••"
                        />
                        <p className="text-xs text-slate-500 mt-2">Must be at least 8 characters and contain uppercase, lowercase, number, and special character.</p>
                    </div>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-primary text-white font-bold py-3 rounded-xl mt-6 hover:bg-blue-600 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-blue-200 dark:shadow-none"
                    >
                         {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Create Account <ArrowRight className="w-5 h-5" /></>}
                    </button>
                    <div className="mt-8 text-center">
                        <p className="text-slate-500 dark:text-slate-400 text-sm">
                            Already have an account?{' '}
                            <button type="button" onClick={() => switchMode('login')} className="text-primary dark:text-blue-400 font-semibold hover:underline">Log in</button>
                        </p>
                    </div>
                </>
             );

        case 'forgot_email':
            return (
                <>
                    <button type="button" onClick={() => switchMode('login')} className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 mb-4">
                        <ChevronLeft className="w-4 h-4" /> Back to Login
                    </button>
                    <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
                        <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                        placeholder="jane@example.com"
                        />
                        <p className="text-xs text-slate-500 mt-2">We'll send you a code to reset your password.</p>
                    </div>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-primary text-white font-bold py-3 rounded-xl mt-6 hover:bg-blue-600 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-blue-200 dark:shadow-none"
                    >
                        {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Send Reset Code <ArrowRight className="w-5 h-5" /></>}
                    </button>
                </>
            );

        case 'forgot_reset':
            return (
                <>
                    <button type="button" onClick={() => switchMode('forgot_email')} className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 mb-4">
                        <ChevronLeft className="w-4 h-4" /> Back
                    </button>
                     <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Verification Code</label>
                        <input
                        type="text"
                        required
                        value={resetCode}
                        onChange={(e) => setResetCode(e.target.value)}
                        className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                        placeholder="123456"
                        />
                    </div>
                    <div className="mt-4">
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">New Password</label>
                        <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                        placeholder="••••••••"
                        />
                        <p className="text-xs text-slate-500 mt-2">Must be at least 8 characters and contain uppercase, lowercase, number, and special character.</p>
                    </div>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-primary text-white font-bold py-3 rounded-xl mt-6 hover:bg-blue-600 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-blue-200 dark:shadow-none"
                    >
                        {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Update Password <KeyRound className="w-5 h-5" /></>}
                    </button>
                </>
            );
      }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex flex-col items-center justify-center p-4 transition-colors duration-300 relative">
      
      {/* Simulation: Email Notification */}
      {mockEmail && (
          <MockEmailNotification 
             title={mockEmail.subject}
             onOpen={() => setShowEmailModal(true)}
             onClose={() => setMockEmail(null)}
          />
      )}

      {/* Simulation: Email Modal */}
      {showEmailModal && mockEmail && (
          <EmailPreviewModal 
             html={mockEmail.html}
             onClose={() => setShowEmailModal(false)}
          />
      )}

      <div className="w-full max-w-md bg-white dark:bg-slate-800 rounded-2xl shadow-xl p-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        
        {/* Clickable Header/Logo area to return to login */}
        <div 
            className="flex flex-col items-center mb-8 cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => switchMode('login')}
            role="button"
            tabIndex={0}
            title="Return to Login"
        >
          <div className="bg-blue-50 dark:bg-slate-700 p-3 rounded-xl mb-4 text-primary dark:text-blue-400">
            <FileEdit className="w-10 h-10" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-1">
             ContentPath
          </h1>
          <h2 className="text-lg font-medium text-slate-600 dark:text-slate-300">
              {viewMode === 'login' && 'Welcome Back'}
              {viewMode === 'signup' && 'Create Account'}
              {viewMode.startsWith('forgot') && 'Reset Password'}
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
              {viewMode === 'login' && 'Plan, create, and schedule with ease.'}
              {viewMode === 'signup' && 'Start your content journey today.'}
              {viewMode.startsWith('forgot') && 'Get back to creating content.'}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/50 text-red-600 dark:text-red-400 text-sm rounded-lg text-center font-medium animate-in fade-in">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="mb-6 p-3 bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-900/50 text-green-600 dark:text-green-400 text-sm rounded-lg text-center font-medium animate-in fade-in">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
            {renderFormContent()}
        </form>
      </div>
    </div>
  );
};
