import { Check, Loader2, Cloud, Save } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SaveIndicatorProps {
  status: 'saving' | 'saved' | 'unsaved' | 'error';
  lastSaved?: Date;
  className?: string;
}

export function SaveIndicator({ status, lastSaved, className }: SaveIndicatorProps) {
  const getTimeAgo = (date: Date) => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    
    if (seconds < 10) return 'just now';
    if (seconds < 60) return `${seconds}s ago`;
    
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    
    return date.toLocaleDateString();
  };

  return (
    <div className={cn("flex items-center gap-2 text-sm", className)}>
      {status === 'saving' && (
        <>
          <Loader2 className="w-4 h-4 animate-spin text-primary" />
          <span className="text-muted-foreground">Saving...</span>
        </>
      )}
      
      {status === 'saved' && (
        <>
          <div className="relative">
            {/* Floppy disk icon */}
            <Save className="w-4 h-4 text-muted-foreground" />
            {/* Check mark overlay */}
            <Check className="w-2.5 h-2.5 text-green-500 absolute -bottom-0.5 -right-0.5 bg-background rounded-full" strokeWidth={3} />
          </div>
          <span className="text-muted-foreground">
            {lastSaved ? getTimeAgo(lastSaved) : 'Saved'}
          </span>
        </>
      )}
      
      {status === 'unsaved' && (
        <>
          <Cloud className="w-4 h-4 text-yellow-500" />
          <span className="text-yellow-500">Unsaved changes</span>
        </>
      )}
      
      {status === 'error' && (
        <>
          <Cloud className="w-4 h-4 text-destructive" />
          <span className="text-destructive">Save failed</span>
        </>
      )}
    </div>
  );
}