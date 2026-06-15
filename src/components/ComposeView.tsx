import { motion } from 'motion/react';
import { X, Send, Command, Zap, Clock } from 'lucide-react';
import { useState } from 'react';

export interface ComposeData {
  to?: string;
  cc?: string;
  bcc?: string;
  subject?: string;
  body?: string;
}

interface ComposeViewProps {
  onClose: () => void;
  initialData?: ComposeData | null;
  onSend?: (data: ComposeData) => void;
}

export function ComposeView({ onClose, initialData, onSend }: ComposeViewProps) {
  const [to, setTo] = useState(initialData?.to || '');
  const [cc, setCc] = useState(initialData?.cc || '');
  const [bcc, setBcc] = useState(initialData?.bcc || '');
  const [subject, setSubject] = useState(initialData?.subject || '');
  const [content, setContent] = useState(initialData?.body || '');
  const [showCcBcc, setShowCcBcc] = useState(!!initialData?.cc || !!initialData?.bcc);

  const handleSend = () => {
    if (onSend) {
      onSend({ to, cc, bcc, subject, body: content });
    }
    onClose();
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.2 }}
      className="flex-1 flex flex-col bg-bg-surface h-full overflow-hidden"
    >
      <div className="flex items-center justify-between px-8 py-5 border-b border-fg-strong/5 bg-bg-base/30 sticky top-0 z-10 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <span className="text-xs uppercase tracking-widest font-bold text-fg-strong font-mono">New Message</span>
          <span className="text-[10px] py-0.5 px-2 bg-fg-strong/5 text-fg-muted border border-fg-strong/5 rounded-sm font-mono flex items-center gap-1">
            <Command size={10} /> N
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button className="text-fg-subtle hover:text-accent-hover transition-colors" title="AI Draft">
            <Zap size={14} fill="currentColor" />
          </button>
          <div className="w-px h-4 bg-fg-strong/10 mx-1"></div>
          <button onClick={onClose} className="text-fg-subtle hover:text-fg-strong transition-colors">
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col p-8 overflow-y-auto">
        <div className="max-w-4xl mx-auto w-full flex-1 flex flex-col">
          <div className="flex items-center gap-2 mb-6 shrink-0">
            <input 
              type="text"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="To:" 
              className="flex-1 bg-transparent border-b border-fg-strong/5 pb-3 text-sm focus:outline-none focus:border-accent/50 transition-colors text-fg-strong placeholder:text-fg-faint font-sans font-medium"
              autoFocus
            />
            {!showCcBcc && (
              <button 
                onClick={() => setShowCcBcc(true)}
                className="text-xs text-fg-subtle font-medium hover:text-fg-strong transition-colors pb-3 shrink-0"
              >
                Cc/Bcc
              </button>
            )}
          </div>

          {showCcBcc && (
            <div className="flex flex-col mb-6 shrink-0">
              <input 
                type="text"
                value={cc}
                onChange={(e) => setCc(e.target.value)}
                placeholder="Cc:" 
                className="w-full bg-transparent border-b border-fg-strong/5 pb-3 mb-6 text-sm focus:outline-none focus:border-accent/50 transition-colors text-fg-strong placeholder:text-fg-faint font-sans font-medium"
              />
              <input 
                type="text"
                value={bcc}
                onChange={(e) => setBcc(e.target.value)}
                placeholder="Bcc:" 
                className="w-full bg-transparent border-b border-fg-strong/5 pb-3 text-sm focus:outline-none focus:border-accent/50 transition-colors text-fg-strong placeholder:text-fg-faint font-sans font-medium"
              />
            </div>
          )}

          <input 
            type="text" 
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject" 
            className="w-full bg-transparent text-xl font-light border-b border-fg-strong/5 pb-3 mb-6 focus:outline-none focus:border-accent/50 transition-colors text-fg-strong placeholder:text-fg-faint tracking-tight shrink-0"
          />
          
          <textarea 
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your message... /ai to draft"
            className="flex-1 w-full bg-transparent resize-none text-sm leading-relaxed text-fg-base focus:outline-none font-sans placeholder:text-fg-faint/50 min-h-[300px]"
          />
        </div>
      </div>

      <div className="px-8 py-4 border-t border-fg-strong/5 bg-bg-base/30 flex justify-between items-center z-10 backdrop-blur-md">
        <div className="flex items-center gap-6 text-[10px] font-mono text-fg-subtle uppercase tracking-wider hidden sm:flex">
          <span>Buffer: Empty</span>
          <span className="text-accent/80">Local Vectors Armed</span>
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <button onClick={handleSend} className="flex items-center justify-center bg-fg-strong/5 hover:bg-fg-strong/10 text-fg-strong border border-fg-strong/10 px-3 py-2 rounded-sm font-bold tracking-widest text-xs transition-colors" title="Schedule to send later">
            <Clock size={14} />
          </button>
          <button onClick={handleSend} className="flex items-center gap-2 bg-accent hover:bg-accent-hover text-bg-base px-6 py-2 rounded-sm font-bold tracking-widest uppercase text-xs transition-colors shadow-[0_0_15px_color-mix(in_srgb,var(--color-accent)_20%,transparent)]">
            <Send size={12} />
            Send
          </button>
        </div>
      </div>
    </motion.div>
  );
}
