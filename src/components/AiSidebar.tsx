import { motion } from 'motion/react';
import { X, Sparkles, Send } from 'lucide-react';
import { useState } from 'react';

interface AiSidebarProps {
  onClose: () => void;
  width?: number;
}

interface ChatMessage {
  role: 'user' | 'ai';
  content: string;
}

export function AiSidebar({ onClose, width = 320 }: AiSidebarProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'ai', content: 'Hello Marius. I am ready to process your emails. What can I do for you today?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [interactionId, setInteractionId] = useState<string | null>(null);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMsg = input.trim();
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setInput('');
    setIsLoading(true);
    
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          input: userMsg,
          previousInteractionId: interactionId
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to get response');

      if (data.interactionId) {
        setInteractionId(data.interactionId);
      }

      setMessages(prev => [...prev, { role: 'ai', content: data.text || 'Done.' }]);
    } catch (e: any) {
      console.error(e);
      setMessages(prev => [...prev, { role: 'ai', content: 'Error: ' + e.message }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <aside 
      style={{ width }}
      className="h-full border-l border-fg-strong/5 bg-bg-panel flex flex-col shrink-0 overflow-hidden"
    >
      <div className="p-4 border-b border-fg-strong/5 flex items-center justify-between sticky top-0 bg-bg-base/80 backdrop-blur-md z-20 shrink-0">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-accent" />
          <span className="text-sm font-bold tracking-tight text-fg-strong font-mono uppercase">AI Assistant</span>
        </div>
        <button onClick={onClose} className="text-fg-subtle hover:text-fg-strong transition-colors p-1" title="Close AI Assistant">
          <X size={16} />
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-lg p-3 text-sm ${
              msg.role === 'user' 
                ? 'bg-accent text-bg-base' 
                : 'bg-fg-strong/5 border border-fg-strong/10 text-fg-strong'
            }`}>
              {msg.content}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="max-w-[85%] rounded-lg p-3 text-sm flex gap-1 items-center text-fg-subtle">
              <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-fg-strong/5 bg-bg-base shrink-0">
        <div className="relative flex items-center">
          <input 
            type="text" 
            placeholder="Ask AI..." 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            disabled={isLoading}
            className="w-full bg-fg-strong/5 border border-fg-strong/10 rounded-full py-2 pl-4 pr-10 text-sm text-fg-base focus:outline-none focus:border-accent/50 transition-colors placeholder:text-fg-faint disabled:opacity-50"
          />
          <button 
            onClick={handleSend}
            disabled={isLoading}
            className="absolute right-2 p-1.5 text-fg-subtle hover:text-accent disabled:hover:text-fg-subtle disabled:opacity-50 transition-colors rounded-full"
          >
            <Send size={14} />
          </button>
        </div>
      </div>
    </aside>
  );
}
