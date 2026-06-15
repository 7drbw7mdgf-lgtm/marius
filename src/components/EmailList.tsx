import { Email } from '../types';
import { cn } from '../utils';
import { motion, useAnimation, useMotionValue, useTransform, PanInfo } from 'motion/react';
import { Search, Minimize2, Maximize2, PanelLeftClose, Trash2, CheckCircle2, Star, Archive } from 'lucide-react';

interface EmailListProps {
  emails: Email[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  width?: number;
  onToggleSidebar?: () => void;
  onToggleExpand?: () => void;
  isExpanded?: boolean;
  onSwipeLeft?: (id: string) => void;
  onSwipeRight?: (id: string) => void;
  swipeLeftAction?: string;
  swipeRightAction?: string;
}

function getActionInfo(action: string) {
  switch (action) {
    case 'mark': return { label: 'Mark', icon: CheckCircle2, colorClass: 'text-green-500' };
    case 'archive': return { label: 'Archive', icon: Archive, colorClass: 'text-blue-500' };
    case 'delete': return { label: 'Delete', icon: Trash2, colorClass: 'text-red-500' };
    case 'star': return { label: 'Star', icon: Star, colorClass: 'text-amber-500' };
    default: return { label: 'Action', icon: CheckCircle2, colorClass: 'text-fg-strong' };
  }
}

function SwipeableEmailItem({ email, index, isSelected, onSelect, onSwipeLeft, onSwipeRight, swipeLeftAction = 'mark', swipeRightAction = 'delete' }: { email: Email, index: number, isSelected: boolean, onSelect: (id: string) => void, onSwipeLeft?: (id: string) => void, onSwipeRight?: (id: string) => void, swipeLeftAction?: string, swipeRightAction?: string }) {
  const dragControls = useAnimation();
  const x = useMotionValue(0);
  const leftActionOpacity = useTransform(x, [20, 80], [0, 1]);
  const rightActionOpacity = useTransform(x, [-80, -20], [1, 0]);

  const leftActionInfo = getActionInfo(swipeRightAction); // Swiping right pulls item right, exposing left background (Right Action by our definition earlier? Wait, drag offset > 100 is swiping right).
  const rightActionInfo = getActionInfo(swipeLeftAction); // Swiping left pulls item left, exposing right background.
  
  const handleDragEnd = async (event: any, info: PanInfo) => {
    const offset = info.offset.x;
    if (offset > 100) {
      // Swipe right action
      onSwipeRight?.(email.id);
    } else if (offset < -100) {
      // Swipe left action
      onSwipeLeft?.(email.id);
    }
    await dragControls.start({ x: 0, transition: { type: 'spring', stiffness: 300, damping: 20 } });
  };

  const LeftIcon = leftActionInfo.icon;
  const RightIcon = rightActionInfo.icon;

  return (
    <motion.div 
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      style={{ overflow: 'hidden' }}
      className="relative w-full mb-0.5 rounded-sm group cursor-pointer"
    >
      {/* Background Actions */}
      <div className="absolute inset-0 flex items-center justify-between px-4 bg-fg-strong/5 rounded-sm">
        <motion.div style={{ opacity: leftActionOpacity }} className={`flex items-center gap-2 ${leftActionInfo.colorClass}`}>
          <LeftIcon size={16} />
          <span className="text-xs font-bold uppercase">{leftActionInfo.label}</span>
        </motion.div>
        <motion.div style={{ opacity: rightActionOpacity }} className={`flex items-center gap-2 ${rightActionInfo.colorClass}`}>
          <span className="text-xs font-bold uppercase">{rightActionInfo.label}</span>
          <RightIcon size={16} />
        </motion.div>
      </div>

      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.4}
        animate={dragControls}
        style={{ x }}
        onDragEnd={handleDragEnd}
        onClick={() => onSelect(email.id)}
        className={cn(
          "w-full text-left p-3 transition-colors duration-200 outline-none flex flex-col gap-1 bg-bg-base relative z-10 border",
          isSelected 
            ? "bg-accent/5 border border-accent/20" 
            : "hover:bg-fg-strong/5 border-transparent"
        )}
      >
        <div className="flex justify-between items-start mb-1 w-full relative z-[-1] pointer-events-none">
          <span className={cn(
            "text-xs font-bold font-mono tracking-wide uppercase",
            email.type === 'hpc' ? 'text-blue-400' :
            email.type === 'github' ? 'text-fg-subtle' :
            email.type === 'workflow' ? 'text-green-500' :
            isSelected ? "text-accent" : "text-accent/80"
          )}>
            {email.type === 'standard' ? 'PROJ: ' + (email.tags[1] || 'Default') : email.type}
          </span>
          <span className="text-[10px] text-fg-subtle font-mono shrink-0">{email.date}</span>
        </div>

        <h4 className={cn(
          "text-sm font-medium transition-colors pointer-events-none",
          isSelected ? "text-fg-strong" : "text-fg-strong group-hover:text-fg-strong"
        )}>
          {email.folder === 'sent' || email.folder === 'outbox' || email.folder === 'drafts' 
            ? `To: ${email.sender}`
            : email.sender}
        </h4>

        <p className={cn(
          "text-xs line-clamp-1 pointer-events-none",
          isSelected ? "text-fg-muted group-hover:text-accent-hover" : "text-fg-subtle"
        )}>
          {email.subject}
        </p>

        <div className="flex gap-2 mt-2 pointer-events-none">
          {email.tags.map(tag => (
            <span key={tag} className="px-1.5 py-0.5 rounded-sm bg-fg-strong/5 text-[9px] uppercase font-mono text-fg-subtle border border-transparent">
              {tag}
            </span>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

export function EmailList({ emails, selectedId, onSelect, width = 320, onToggleSidebar, onToggleExpand, isExpanded }: EmailListProps) {
  return (
    <aside 
      style={{ width }}
      className="border-r border-fg-strong/5 flex flex-col bg-bg-base h-full relative z-10 shrink-0"
    >
      <div className="p-3 border-b border-fg-strong/5 sticky top-0 bg-bg-base/80 backdrop-blur-md z-20 flex gap-2 items-center">
        <div className="relative group flex items-center flex-1">
          <Search className="absolute left-3 text-fg-subtle group-focus-within:text-accent transition-colors" size={14} />
          <input 
            type="text" 
            placeholder="Semantic search (e.g. 'recent outputs')..." 
            className="w-full bg-fg-strong/5 border border-fg-strong/10 rounded-md py-1.5 pl-9 pr-4 text-sm text-fg-base focus:outline-none focus:border-accent/50 transition-colors font-mono placeholder:text-fg-faint placeholder:font-sans"
          />
        </div>
        {(onToggleExpand || onToggleSidebar) && (
          <div className="flex gap-1 items-center shrink-0">
            {onToggleExpand && (
              <button onClick={onToggleExpand} className="text-fg-subtle hover:text-fg-strong transition-colors p-1" title={isExpanded ? "Restore Sidebar" : "Expand Sidebar Fully"}>
                {isExpanded ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              </button>
            )}
            {onToggleSidebar && (
              <button onClick={onToggleSidebar} className="text-fg-subtle hover:text-fg-strong transition-colors p-1" title="Hide Sidebar">
                <PanelLeftClose size={16} />
              </button>
            )}
          </div>
        )}
      </div>
      <div className="flex-1 overflow-y-auto overflow-x-hidden p-2 space-y-0.5 pb-32">
        {emails.map((email, index) => {
          const isSelected = selectedId === email.id;
          return (
            <SwipeableEmailItem 
              key={email.id}
              email={email}
              index={index}
              isSelected={isSelected}
              onSelect={onSelect}
            />
          );
        })}
      </div>
    </aside>
  );
}
