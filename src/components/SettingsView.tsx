import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, User, Lock, Bell, Shield, Database, Palette, LogOut } from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';

interface SettingsViewProps {
  onClose: () => void;
  theme: string;
  setTheme: (theme: string) => void;
  colorMode: 'dark' | 'light';
  setColorMode: (mode: 'dark' | 'light') => void;
  swipeLeftAction: string;
  setSwipeLeftAction: (action: string) => void;
  swipeRightAction: string;
  setSwipeRightAction: (action: string) => void;
  needsAuth?: boolean;
  user?: FirebaseUser | null;
  handleLogin?: () => void;
  handleLogout?: () => void;
}

export function SettingsView({ onClose, theme, setTheme, colorMode, setColorMode, swipeLeftAction, setSwipeLeftAction, swipeRightAction, setSwipeRightAction, needsAuth, user, handleLogin, handleLogout }: SettingsViewProps) {
  const [activeTab, setActiveTab] = useState('profile');

  const themes = [
    { id: 'theme-cosmic', name: 'Cosmic (Amber)', color: '#f59e0b' },
    { id: 'theme-ocean', name: 'Ocean (Blue)', color: '#3b82f6' },
    { id: 'theme-forest', name: 'Forest (Green)', color: '#10b981' },
    { id: 'theme-rose', name: 'Rose (Red)', color: '#f43f5e' },
  ];

  return (
    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="w-full max-w-2xl bg-bg-panel border border-fg-strong/10 rounded-xl shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-fg-strong/5 bg-bg-base/50">
          <h2 className="text-xs font-bold tracking-widest uppercase text-fg-strong font-mono">Settings</h2>
          <button onClick={onClose} className="text-fg-subtle hover:text-fg-strong transition-colors">
            <X size={16} />
          </button>
        </div>
        
        <div className="flex flex-col sm:flex-row flex-1 min-h-[400px]">
          <div className="w-full sm:w-48 border-b sm:border-b-0 sm:border-r border-fg-strong/5 p-4 space-y-1 bg-bg-base/30 flex sm:flex-col gap-2 sm:gap-1 overflow-x-auto">
            <button onClick={() => setActiveTab('profile')} className={`flex-1 sm:w-full flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-sm min-w-[100px] justify-center sm:justify-start ${activeTab === 'profile' ? 'bg-fg-strong/5 text-fg-strong border border-fg-strong/5' : 'text-fg-subtle hover:text-fg-base hover:bg-fg-strong/5 transition-colors'}`}>
              <User size={14} /> Profile
            </button>
            <button onClick={() => setActiveTab('appearance')} className={`flex-1 sm:w-full flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-sm min-w-[100px] justify-center sm:justify-start ${activeTab === 'appearance' ? 'bg-fg-strong/5 text-fg-strong border border-fg-strong/5' : 'text-fg-subtle hover:text-fg-base hover:bg-fg-strong/5 transition-colors'}`}>
              <Palette size={14} /> Appearance
            </button>
            <button className="flex-1 sm:w-full flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-sm text-fg-subtle hover:text-fg-base hover:bg-fg-strong/5 transition-colors min-w-[100px] justify-center sm:justify-start">
              <Lock size={14} /> Security
            </button>
            <button className="flex-1 sm:w-full flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-sm text-fg-subtle hover:text-fg-base hover:bg-fg-strong/5 transition-colors min-w-[120px] justify-center sm:justify-start">
              <Bell size={14} /> Notifications
            </button>
          </div>
          
          <div className="flex-1 p-6 sm:p-8 overflow-y-auto">
            {activeTab === 'profile' && (
              <div className="space-y-6">
              <div>
                <h3 className="text-[10px] font-mono font-bold tracking-widest text-fg-subtle uppercase mb-4">Google Account</h3>
                <div className="space-y-4">
                  {needsAuth ? (
                    <div className="flex flex-col gap-3 items-start">
                      <p className="text-sm text-fg-muted">Sign in with your Google account to access your Gmail and send real emails.</p>
                      <button onClick={handleLogin} className="flex items-center gap-2 bg-fg-strong/5 hover:bg-fg-strong/10 text-fg-strong px-4 py-2 rounded-sm transition-colors border border-fg-strong/10 shadow-sm whitespace-nowrap group">
                         <svg className="w-4 h-4 shrink-0" viewBox="0 0 48 48">
                           <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                           <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                           <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                           <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                         </svg>
                         <span className="group-hover:text-amber-500 transition-colors">Sign in with Google</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex items-center gap-4 bg-fg-strong/5 p-4 rounded-sm border border-fg-strong/10">
                        {user?.photoURL && <img src={user.photoURL} alt="Profile" className="w-12 h-12 rounded-full" referrerPolicy="no-referrer" />}
                        <div className="flex-1">
                          <p className="text-sm font-medium text-fg-strong">{user?.displayName}</p>
                          <p className="text-xs text-fg-muted">{user?.email}</p>
                        </div>
                        <button onClick={handleLogout} className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-red-500 hover:text-red-400 hover:bg-red-500/10 rounded-sm transition-colors border border-red-500/20">
                          <LogOut size={14} />
                          Sign Out
                        </button>
                      </div>
                      
                      <div>
                        <label className="block text-xs font-medium text-fg-muted mb-1">Display Name</label>
                        <input type="text" readOnly value={user?.displayName || "Me"} className="w-full bg-fg-strong/5 border border-fg-strong/10 rounded-sm px-3 py-2 text-sm text-fg-muted focus:outline-none" />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-fg-muted mb-1">Email Address</label>
                        <input type="email" readOnly value={user?.email || "me@marius.local"} className="w-full bg-fg-strong/5 border border-fg-strong/10 rounded-sm px-3 py-2 text-sm text-fg-muted focus:outline-none" />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-fg-muted mb-1 mt-4">Signature</label>
                    <input type="text" defaultValue="Sent securely via MARIUS" className="w-full bg-fg-strong/5 border border-fg-strong/10 rounded-sm px-3 py-2 text-sm text-fg-strong focus:outline-none focus:border-accent/50" />
                  </div>
                </div>
              </div>
              
              <div className="border-t border-fg-strong/5 pt-6 mt-6">
                <h3 className="text-[10px] font-mono font-bold tracking-widest text-fg-subtle uppercase mb-4">System Preferences</h3>
                <div className="space-y-4 text-sm text-fg-base">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <div className="relative flex items-center justify-center w-4 h-4 rounded-sm border border-accent/50 bg-accent/20 text-accent">
                      <svg viewBox="0 0 14 14" fill="none" className="w-3 h-3">
                        <path d="M3 8L6 11L11 3.5" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
                      </svg>
                    </div>
                    <span className="group-hover:text-fg-strong transition-colors">Enable Local Inference Routing</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <div className="relative flex items-center justify-center w-4 h-4 rounded-sm border border-accent/50 bg-accent/20 text-accent">
                      <svg viewBox="0 0 14 14" fill="none" className="w-3 h-3">
                        <path d="M3 8L6 11L11 3.5" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
                      </svg>
                    </div>
                    <span className="group-hover:text-fg-strong transition-colors">End-to-End Encryption (E2EE)</span>
                  </label>
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <div className="relative flex items-center w-4 h-4 rounded-sm border border-fg-strong/20 bg-fg-strong/5">
                    </div>
                    <span className="group-hover:text-fg-strong transition-colors">Offline Sync Battery Saver</span>
                  </label>
                </div>
              </div>

              <div className="border-t border-fg-strong/5 pt-6 mt-6">
                <h3 className="text-[10px] font-mono font-bold tracking-widest text-fg-subtle uppercase mb-4">Gestures & Actions</h3>
                <div className="space-y-4 text-sm text-fg-base">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <label className="text-xs font-medium text-fg-muted">Swipe Left Action (Pull Left)</label>
                    <select 
                      value={swipeLeftAction} 
                      onChange={(e) => setSwipeLeftAction(e.target.value)}
                      className="bg-bg-panel border border-fg-strong/10 rounded-sm px-2 py-1.5 text-xs text-fg-strong focus:outline-none focus:border-accent/50 w-full sm:w-[150px]"
                    >
                      <option value="mark">Mark Read/Unread</option>
                      <option value="archive">Archive</option>
                      <option value="delete">Delete</option>
                      <option value="star">Star</option>
                    </select>
                  </div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <label className="text-xs font-medium text-fg-muted">Swipe Right Action (Pull Right)</label>
                    <select 
                      value={swipeRightAction} 
                      onChange={(e) => setSwipeRightAction(e.target.value)}
                      className="bg-bg-panel border border-fg-strong/10 rounded-sm px-2 py-1.5 text-xs text-fg-strong focus:outline-none focus:border-accent/50 w-full sm:w-[150px]"
                    >
                      <option value="mark">Mark Read/Unread</option>
                      <option value="archive">Archive</option>
                      <option value="delete">Delete</option>
                      <option value="star">Star</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>
            )}

            {activeTab === 'appearance' && (
              <div className="space-y-8">
                <div>
                  <h3 className="text-[10px] font-mono font-bold tracking-widest text-fg-subtle uppercase mb-4">Mode</h3>
                  <div className="flex bg-fg-strong/5 border border-fg-strong/10 p-1 rounded-sm w-full sm:w-1/2">
                    <button
                      onClick={() => setColorMode('dark')}
                      className={`flex-1 py-2 text-xs font-bold tracking-wider uppercase rounded-sm transition-colors ${
                        colorMode === 'dark' ? 'bg-bg-panel text-fg-strong shadow-sm' : 'text-fg-muted hover:text-fg-base'
                      }`}
                    >
                      Dark
                    </button>
                    <button
                      onClick={() => setColorMode('light')}
                      className={`flex-1 py-2 text-xs font-bold tracking-wider uppercase rounded-sm transition-colors ${
                        colorMode === 'light' ? 'bg-bg-panel text-fg-strong shadow-sm' : 'text-fg-muted hover:text-fg-base'
                      }`}
                    >
                      Light
                    </button>
                  </div>
                </div>

                <div>
                  <h3 className="text-[10px] font-mono font-bold tracking-widest text-fg-subtle uppercase mb-4">Color Theme</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {themes.map((t) => (
                      <button
                        key={t.id}
                        onClick={() => setTheme(t.id)}
                        className={`flex items-center gap-3 p-3 rounded-sm border transition-colors ${
                          theme === t.id
                            ? 'border-accent bg-accent/10'
                            : 'border-fg-strong/10 bg-fg-strong/5 hover:bg-fg-strong/10'
                        }`}
                      >
                        <div className="w-4 h-4 rounded-full" style={{ backgroundColor: t.color }}></div>
                        <span className={`text-sm font-medium ${theme === t.id ? 'text-fg-strong' : 'text-fg-muted'}`}>
                          {t.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
        
        <div className="px-6 py-4 border-t border-fg-strong/5 bg-bg-base/50 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-fg-muted hover:text-fg-strong text-xs font-bold tracking-widest uppercase rounded-sm transition-colors">
            Cancel
          </button>
          <button onClick={onClose} className="px-5 py-2 bg-accent hover:bg-accent-hover text-bg-base text-xs font-bold tracking-widest uppercase rounded-sm transition-colors shadow-[0_0_15px_color-mix(in_srgb,var(--color-accent)_20%,transparent)]">
            Save Changes
          </button>
        </div>
      </motion.div>
    </div>
  );
}
