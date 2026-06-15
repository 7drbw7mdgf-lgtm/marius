import { Email } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Bot, Paperclip, Terminal, KanbanSquare, Link2, CalendarDays, CheckCircle2, CornerUpLeft, MoreHorizontal, FileJson, FileTerminal, ShieldCheck, Forward, Archive, Trash2 } from 'lucide-react';
import { cn } from '../utils';

interface EmailViewProps {
  email: Email | null;
  onReply?: () => void;
  onReplyAll?: () => void;
  onForward?: () => void;
  onArchive?: () => void;
  onDelete?: () => void;
}

export function EmailView({ email, onReply, onReplyAll, onForward, onArchive, onDelete }: EmailViewProps) {
  if (!email) {
    return (
      <section className="flex-1 flex flex-col items-center justify-center bg-bg-surface h-full text-fg-faint">
        <Bot size={48} className="mb-4 opacity-20" />
        <p className="font-mono text-sm tracking-wider uppercase">Vault Unlocked • Waiting</p>
      </section>
    );
  }

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  return (
    <section className="flex-1 flex flex-col bg-bg-surface relative w-full h-full">
      <div className="flex-1 overflow-y-auto p-6 md:p-10 relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={email.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="max-w-3xl mx-auto space-y-6 pb-32"
          >
            {/* Header Area */}
            <div className="space-y-1">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 bg-green-500/10 text-green-500 border border-green-500/20 text-[10px] font-mono rounded-sm flex items-center gap-1.5 uppercase">
                    <ShieldCheck size={12} /> SECURE END-TO-END
                  </span>
                  <span className="text-fg-faint text-[10px] font-mono uppercase">ID: {email.id}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button className="w-8 h-8 flex items-center justify-center rounded-sm hover:bg-fg-strong/5 text-fg-subtle hover:text-fg-strong transition-colors">
                    <CornerUpLeft size={14} />
                  </button>
                  <button className="w-8 h-8 flex items-center justify-center rounded-sm hover:bg-fg-strong/5 text-fg-subtle hover:text-fg-strong transition-colors">
                    <MoreHorizontal size={14} />
                  </button>
                </div>
              </div>
              
              <h2 className="text-2xl md:text-3xl font-light text-fg-strong leading-tight">
                {email.subject}
              </h2>
              
              <div className="flex items-center justify-between py-1.5 px-2 pr-2 rounded-full border border-fg-strong/10 bg-fg-strong/5 gap-4 mt-6 mb-4 overflow-hidden">
                <div className="flex items-center gap-3 w-full">
                  <div className="w-8 h-8 rounded-full bg-amber-900/30 border border-amber-700/30 flex items-center justify-center text-accent font-bold text-xs shrink-0">
                    {getInitials(email.sender)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm text-fg-strong font-medium truncate">
                      {email.sender} <span className="text-fg-subtle font-normal hidden sm:inline">&lt;{email.senderEmail}&gt;</span>
                    </div>
                    <div className="text-[10px] text-fg-subtle mt-0.5 truncate">
                      {email.date} <span className="hidden sm:inline">• Sent via encrypted relay</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 ml-auto hidden sm:flex">
                    <button onClick={onReply} title="Reply" className="flex items-center justify-center w-8 h-8 hover:bg-fg-strong/10 text-fg-strong rounded-full transition-colors">
                      <CornerUpLeft size={14} />
                    </button>
                    <button onClick={onReplyAll} title="Reply All" className="flex items-center justify-center w-8 h-8 hover:bg-fg-strong/10 text-fg-strong rounded-full transition-colors">
                      <CornerUpLeft size={14} className="scale-x-[-1]" />
                    </button>
                    <button onClick={onForward} title="Forward" className="flex items-center justify-center w-8 h-8 hover:bg-fg-strong/10 text-fg-strong rounded-full transition-colors">
                      <Forward size={14} />
                    </button>
                    <div className="w-px h-4 bg-fg-strong/10 mx-1"></div>
                    <button onClick={onArchive} title="Archive" className="flex items-center justify-center w-8 h-8 hover:bg-fg-strong/10 text-fg-muted hover:text-fg-strong rounded-full transition-colors">
                      <Archive size={14} />
                    </button>
                    <button onClick={onDelete} title="Delete" className="flex items-center justify-center w-8 h-8 hover:bg-fg-strong/10 text-fg-muted hover:text-red-400 rounded-full transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Local AI Context Block */}
            {email.aiContext && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                transition={{ delay: 0.1 }}
                className="rounded-sm border border-accent/20 bg-accent/5 overflow-hidden"
              >
                <div className="bg-accent/10 px-4 py-2 border-b border-accent/20 flex items-center gap-2">
                  <SparklesIcon size={14} className="text-accent" />
                  <span className="text-xs font-mono font-medium text-accent tracking-widest uppercase">LOCAL_AI_CONTEXT</span>
                  {email.aiContext.sentiment && (
                    <span className="ml-auto text-[9px] uppercase font-mono text-accent/70 border border-accent/20 px-1.5 py-0.5 rounded-sm">
                      {email.aiContext.sentiment}
                    </span>
                  )}
                </div>
                <div className="p-4 space-y-4">
                  {email.aiContext.summary && (
                    <p className="text-sm text-fg-base leading-relaxed font-sans">
                      {email.aiContext.summary}
                    </p>
                  )}
                  
                  {email.aiContext.actionItems && email.aiContext.actionItems.length > 0 && (
                    <div>
                      <h4 className="text-[10px] font-mono text-accent/60 mb-2 uppercase tracking-widest">Suggested Workflows</h4>
                      <div className="flex flex-wrap gap-2">
                        {email.aiContext.actionItems.map((item, i) => (
                          <button key={i} className="flex items-center gap-2 text-xs bg-fg-strong/5 hover:bg-accent/10 border border-fg-strong/5 hover:border-accent/30 text-fg-base hover:text-accent-hover px-2.5 py-1.5 rounded-sm transition-all group">
                            <span className="opacity-50 group-hover:opacity-100 transition-opacity">{getIconForAction(item)}</span>
                            {item}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* Body */}
            <div className="prose prose-invert prose-sm max-w-none text-fg-base space-y-4 font-sans leading-relaxed">
              {email.body.split('\n').map((paragraph, idx) => (
                paragraph.trim() ? (
                  <p key={idx}>{paragraph}</p>
                ) : (
                  <br key={idx} />
                )
              ))}
            </div>

            {/* Attachments & Artifacts */}
            {email.attachments && email.attachments.length > 0 && (
              <div className="mt-8 border-t border-fg-strong/5 pt-6">
                 <h3 className="text-[10px] font-mono text-fg-subtle uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Paperclip size={12} />
                  Artifacts ({email.attachments.length})
                 </h3>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                   {email.attachments.map((file, i) => (
                     <div key={i} className={cn(
                       "p-4 border border-fg-strong/10 rounded-lg bg-white/[0.02] flex items-center justify-between group cursor-pointer transition-all",
                       file.executable ? "hover:border-green-500/50" : "hover:border-accent/50"
                     )}>
                        <div>
                          <div className="text-[10px] font-mono text-fg-subtle mb-1 tracking-widest uppercase">
                            {file.executable ? 'EXECUTABLE' : 'ATTACHMENT'}
                          </div>
                          <div className="text-sm font-medium text-fg-strong flex items-center gap-2">
                            {file.executable ? <FileTerminal size={14} className="text-green-500 opacity-60 group-hover:opacity-100 transition-opacity" /> : <FileJson size={14} className="text-accent opacity-60 group-hover:opacity-100 transition-opacity" />}
                            {file.name}
                          </div>
                        </div>
                        <div className={cn(
                          "text-[10px] uppercase font-mono font-bold tracking-widest opacity-0 group-hover:opacity-100 transition-opacity",
                          file.executable ? "text-green-500" : "text-accent"
                        )}>
                          {file.executable ? '[X] RUN LOCALLY' : '[L] LINK TO PROJECT'}
                        </div>
                     </div>
                   ))}
                 </div>
              </div>
            )}
            
          </motion.div>
        </AnimatePresence>
      </div>
      
      {/* Target Gradient Overlay overlay at the bottom so text fades out nicely behind the pill */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-bg-surface to-transparent pointer-events-none z-20"></div>
    </section>
  );
}

function SparklesIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 3v18" />
      <path d="m3 12 18 0" />
      <path d="m5.5 5.5 13 13" />
      <path d="m18.5 5.5-13 13" />
    </svg>
  );
}

function getIconForAction(action: string) {
  const t = action.toLowerCase();
  if (t.includes('kanban') || t.includes('task')) return <KanbanSquare size={14} />;
  if (t.includes('script') || t.includes('run')) return <Terminal size={14} />;
  if (t.includes('link') || t.includes('attach')) return <Link2 size={14} />;
  if (t.includes('schedule') || t.includes('calendar') || t.includes('meeting')) return <CalendarDays size={14} />;
  return <CheckCircle2 size={14} />;
}
