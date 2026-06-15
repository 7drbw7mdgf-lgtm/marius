import { useState, useMemo, useRef, useEffect } from 'react';

import { EmailList } from './components/EmailList';
import { EmailView } from './components/EmailView';
import { ComposeView, ComposeData } from './components/ComposeView';
import { SettingsView } from './components/SettingsView';
import { AiSidebar } from './components/AiSidebar';
import { mockEmails } from './data';
import { Email } from './types';
import { AnimatePresence } from 'motion/react';
import { initAuth, googleSignIn, logout } from './auth';
import { fetchEmails, sendEmail, modifyEmail } from './gmail';
import { User } from 'firebase/auth';

import { Settings as SettingsIcon, PanelLeftClose, PanelLeftOpen, Maximize2, Minimize2, Sparkles, LogIn, LogOut, RefreshCw } from 'lucide-react';

export default function App() {
  const [emails, setEmails] = useState<Email[]>(mockEmails);
  const [activeNavId, setActiveNavId] = useState('inbox');
  const [selectedEmailId, setSelectedEmailId] = useState<string | null>(mockEmails[0].id);
  const [isComposing, setIsComposing] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isAiSidebarOpen, setIsAiSidebarOpen] = useState(false);
  const [aiSidebarWidth, setAiSidebarWidth] = useState(320);
  const [composeData, setComposeData] = useState<ComposeData | null>(null);
  const [sidebarWidth, setSidebarWidth] = useState(320);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [windowWidth, setWindowWidth] = useState(() => typeof window !== 'undefined' ? window.innerWidth : 1000);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('marius-theme') || 'theme-cosmic';
    }
    return 'theme-cosmic';
  });
  const [colorMode, setColorMode] = useState<'dark' | 'light'>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('marius-colormode') as 'dark' | 'light') || 'dark';
    }
    return 'dark';
  });
  const [swipeLeftAction, setSwipeLeftAction] = useState(() => {
    if (typeof window !== 'undefined') return localStorage.getItem('marius-swipe-left') || 'mark';
    return 'mark';
  });
  const [swipeRightAction, setSwipeRightAction] = useState(() => {
    if (typeof window !== 'undefined') return localStorage.getItem('marius-swipe-right') || 'delete';
    return 'delete';
  });
  const isDragging = useRef(false);

  useEffect(() => {
    if (colorMode === 'light') {
      document.documentElement.className = `${theme} light-mode`;
    } else {
      document.documentElement.className = theme;
    }
    localStorage.setItem('marius-theme', theme);
    localStorage.setItem('marius-colormode', colorMode);
    localStorage.setItem('marius-swipe-left', swipeLeftAction);
    localStorage.setItem('marius-swipe-right', swipeRightAction);
  }, [theme, colorMode, swipeLeftAction, swipeRightAction]);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging.current) return;
      setSidebarWidth(Math.min(Math.max(e.clientX, 250), window.innerWidth));
    };

    const handleMouseUp = () => {
      if (isDragging.current) {
        isDragging.current = false;
        document.body.style.cursor = 'default';
      }
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  useEffect(() => {
    return initAuth(
      async (user, token) => {
        setUser(user);
        setNeedsAuth(false);
        refreshEmails();
      },
      () => {
        setUser(null);
        setNeedsAuth(true);
      }
    );
  }, []);

  const refreshEmails = async () => {
    try {
      setIsRefreshing(true);
      const fetched = await fetchEmails();
      if (fetched.length > 0) {
        setEmails(fetched);
        if (!selectedEmailId && fetched.length > 0) setSelectedEmailId(fetched[0].id);
      }
    } catch (e) {
      console.error('Error fetching emails', e);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleLogin = async () => {
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setNeedsAuth(false);
        refreshEmails();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setNeedsAuth(true);
    setEmails(mockEmails);
  };

  // Filter emails based on the "Pill" navigation acting as active folder
  const filteredEmails = useMemo(() => {
    return emails.filter(email => email.folder === activeNavId);
  }, [emails, activeNavId]);

  const selectedEmail = useMemo(() => {
    return emails.find(e => e.id === selectedEmailId) || null;
  }, [emails, selectedEmailId]);

  const handleComposeNew = () => {
    setComposeData(null);
    setIsComposing(true);
  };

  const handleReply = () => {
    if (selectedEmail) {
      setComposeData({
        to: selectedEmail.senderEmail,
        subject: selectedEmail.subject.startsWith('Re:') ? selectedEmail.subject : `Re: ${selectedEmail.subject}`,
        body: `\n\n> On ${selectedEmail.date}, ${selectedEmail.sender} wrote:\n> ${selectedEmail.body.replace(/\n/g, '\n> ')}`
      });
      setIsComposing(true);
    }
  };

  const handleForward = () => {
    if (selectedEmail) {
      setComposeData({
        to: '',
        subject: selectedEmail.subject.startsWith('Fwd:') ? selectedEmail.subject : `Fwd: ${selectedEmail.subject}`,
        body: `\n\n> -------- Forwarded Message --------\n> Subject: ${selectedEmail.subject}\n> Date: ${selectedEmail.date}\n> From: ${selectedEmail.sender}\n> To: Me\n>\n> ${selectedEmail.body.replace(/\n/g, '\n> ')}`
      });
      setIsComposing(true);
    }
  };

  const handleArchive = async () => {
    if (selectedEmailId) {
      if (window.confirm('Archive this email?')) {
        if (!needsAuth && !selectedEmailId.startsWith('msg-')) await modifyEmail(selectedEmailId, 'archive');
        setEmails(prev => prev.map(e => e.id === selectedEmailId ? { ...e, folder: 'archive' } : e));
        setSelectedEmailId(null);
      }
    }
  };

  const handleDelete = async () => {
    if (selectedEmailId) {
      if (window.confirm('Move this email to trash?')) {
        if (!needsAuth && !selectedEmailId.startsWith('msg-')) await modifyEmail(selectedEmailId, 'trash');
        setEmails(prev => prev.map(e => e.id === selectedEmailId ? { ...e, folder: 'trash' } : e));
        setSelectedEmailId(null);
      }
    }
  };

  const handleSwipeAction = async (id: string, action: string) => {
    switch(action) {
      case 'delete':
        if (window.confirm('Move this email to trash?')) {
          if (!needsAuth && !id.startsWith('msg-')) await modifyEmail(id, 'trash');
          setEmails(prev => prev.map(e => e.id === id ? { ...e, folder: 'trash' } : e));
          if (selectedEmailId === id) setSelectedEmailId(null);
        }
        break;
      case 'archive':
        if (window.confirm('Archive this email?')) {
          if (!needsAuth && !id.startsWith('msg-')) await modifyEmail(id, 'archive');
          setEmails(prev => prev.map(e => e.id === id ? { ...e, folder: 'archive' } : e));
          if (selectedEmailId === id) setSelectedEmailId(null);
        }
        break;
      case 'mark':
        const targetEmail = emails.find(e => e.id === id);
        if (targetEmail) {
          const newReadStatus = !targetEmail.read;
          if (!needsAuth && !id.startsWith('msg-')) await modifyEmail(id, newReadStatus ? 'markRead' : 'markUnread');
          setEmails(prev => prev.map(e => e.id === id ? { ...e, read: newReadStatus } : e));
        }
        break;
      case 'star':
        const emailToStar = emails.find(e => e.id === id);
        if (emailToStar) {
          const isStarred = emailToStar.tags.includes('starred');
          if (!needsAuth && !id.startsWith('msg-')) await modifyEmail(id, isStarred ? 'unstar' : 'star');
          setEmails(prev => prev.map(e => {
            if (e.id !== id) return e;
            const tags = isStarred ? e.tags.filter(t => t !== 'starred') : [...e.tags, 'starred'];
            return { ...e, tags };
          }));
        }
        break;
    }
  };

  const handleSendEmail = async (data: ComposeData) => {
    if (!needsAuth) {
      try {
        await sendEmail(data.to, data.subject || '', data.body || '');
      } catch (e) {
        console.error('Failed to send email via Gmail:', e);
        alert('Failed to send email. Check console.');
        return;
      }
    }

    const newEmail: Email = {
       id: `msg-sent-${Date.now()}`,
       folder: 'sent',
       sender: user?.displayName || 'Me',
       senderEmail: user?.email || 'me@local.host',
       subject: data.subject || '(no subject)',
       snippet: data.body?.substring(0, 50) || '',
       body: data.body || '',
       date: 'Just now',
       read: true,
       tags: [],
       type: 'standard'
    };
    setEmails(prev => [newEmail, ...prev]);
  };

  return (
    <div className="flex flex-col h-screen w-full bg-bg-base text-fg-base font-sans selection:bg-accent/30 overflow-hidden">
      
      {/* Target Design incorporates a Top Header */}
      <header className="h-14 border-b border-fg-strong/5 flex items-center justify-between px-6 bg-bg-panel shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 bg-accent rounded-sm flex items-center justify-center">
            <svg className="w-5 h-5 text-bg-base" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71z"/></svg>
          </div>
          <span className="text-lg font-semibold tracking-tight text-fg-strong">MARIUS</span>
          <div className="h-4 w-[1px] bg-fg-strong/10 mx-2"></div>
          <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-accent/80">
            <div className="w-2 h-2 rounded-full bg-accent animate-pulse"></div>Local Node Active
          </div>
        </div>
        <div className="flex items-center gap-6 text-[10px] font-mono text-fg-subtle uppercase tracking-wider">
          <span className="hidden sm:inline">Offline Sync: 100%</span>
          <span>E2EE: Verified</span>
          <button 
            onClick={() => setIsAiSidebarOpen(!isAiSidebarOpen)} 
            className={`flex items-center gap-1.5 transition-colors ${isAiSidebarOpen ? 'text-accent' : 'text-fg-subtle hover:text-fg-strong'}`}
            title="AI Assistant"
          >
            <Sparkles size={14} />
            <span className="hidden sm:inline">AI</span>
          </button>
          
          {/* auth controls moved to settings */}
          {!needsAuth && (
            <div className="flex items-center gap-3 border-l border-fg-strong/10 pl-6 ml-2">
              <button onClick={refreshEmails} className={`${isRefreshing ? 'animate-spin' : ''} text-fg-subtle hover:text-fg-strong transition-colors`} title="Refresh Emails">
                <RefreshCw size={14} />
              </button>
            </div>
          )}

          <button onClick={() => setIsSettingsOpen(true)} className="ml-2 text-fg-subtle hover:text-fg-strong transition-colors" title="Settings">
            <SettingsIcon size={14} />
          </button>
        </div>
      </header>
      
      {/* 
        Grid Layout bypassing the traditional left side-bar.
        Instead, we have EmailList + EmailView stretching across the workspace,
        guided entirely by the floating nav pill at the bottom.
      */}
      <main className="flex-1 flex overflow-hidden relative">
        {!isSidebarOpen && (
          <button 
            onClick={() => setIsSidebarOpen(true)}
            className="absolute top-3 left-3 z-40 bg-bg-panel/90 backdrop-blur-md border border-fg-strong/10 p-2 rounded-md shadow-lg text-fg-subtle hover:text-fg-strong transition-colors outline-none"
            title="Show Sidebar"
          >
            <PanelLeftOpen size={16} />
          </button>
        )}

        {isSidebarOpen && (
          <>
            <EmailList 
              width={sidebarWidth}
              emails={filteredEmails} 
              selectedId={selectedEmailId} 
              onSelect={(id) => {
                setSelectedEmailId(id);
                setIsComposing(false);
              }}
              onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
              onToggleExpand={() => setSidebarWidth(sidebarWidth >= windowWidth - 10 ? 320 : windowWidth)}
              isExpanded={sidebarWidth >= windowWidth - 10}
              onSwipeLeft={(id) => handleSwipeAction(id, swipeLeftAction)}
              onSwipeRight={(id) => handleSwipeAction(id, swipeRightAction)}
              swipeLeftAction={swipeLeftAction}
              swipeRightAction={swipeRightAction}
            />
            
            <div 
              className="w-1 cursor-col-resize hover:bg-accent/50 active:bg-accent transition-colors z-20 shrink-0 bg-transparent -ml-[1px]"
              onMouseDown={() => {
                isDragging.current = true;
                document.body.style.cursor = 'col-resize';
              }}
            />
          </>
        )}

        {isComposing ? (
          <ComposeView 
            onClose={() => setIsComposing(false)} 
            initialData={composeData} 
            onSend={handleSendEmail}
          />
        ) : (
          <EmailView 
            email={selectedEmail} 
            onReply={handleReply}
            onReplyAll={handleReply}
            onForward={handleForward}
            onArchive={handleArchive}
            onDelete={handleDelete}
          />
        )}

        {isAiSidebarOpen && (
          <AiSidebar 
            width={aiSidebarWidth}
            onClose={() => setIsAiSidebarOpen(false)} 
          />
        )}
      </main>



      <AnimatePresence>
        {isSettingsOpen && (
          <SettingsView 
            onClose={() => setIsSettingsOpen(false)} 
            theme={theme}
            setTheme={setTheme}
            colorMode={colorMode}
            setColorMode={setColorMode}
            swipeLeftAction={swipeLeftAction}
            setSwipeLeftAction={setSwipeLeftAction}
            swipeRightAction={swipeRightAction}
            setSwipeRightAction={setSwipeRightAction}
            needsAuth={needsAuth}
            user={user}
            handleLogin={handleLogin}
            handleLogout={handleLogout}
          />
        )}
      </AnimatePresence>

      <div className="fixed bottom-4 left-6 text-[10px] font-mono text-fg-faint hidden md:block z-40 pointer-events-none">
        [⌘] COMMAND PALETTE • [?] SHORTCUTS
      </div>
      <div className="fixed bottom-4 right-6 text-[10px] font-mono text-fg-faint uppercase tracking-tighter italic hidden md:block z-40 pointer-events-none">
        Local Model: Active
      </div>
    </div>
  );
}
