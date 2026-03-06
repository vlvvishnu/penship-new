import { FileText, Edit3 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MobileViewTabsProps {
  activeView: 'title-page' | 'screenplay';
  onViewChange: (view: 'title-page' | 'screenplay') => void;
  wordCount: number;
  pageCount: number;
  isScript?: boolean; // Hide title page for Super Doc
}

export function MobileViewTabs({
  activeView,
  onViewChange,
  wordCount,
  pageCount,
  isScript = true,
}: MobileViewTabsProps) {
  return (
    <div className="bg-card border-b border-border/50 px-4 py-2 flex items-center justify-between md:hidden">
      <div className="flex items-center gap-1">
        {isScript && (
          <button
            onClick={() => onViewChange('title-page')}
            className={cn(
              'px-3 py-1.5 text-sm font-medium transition-colors relative',
              activeView === 'title-page'
                ? 'text-primary'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            Title Page
            {activeView === 'title-page' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
            )}
          </button>
        )}
        <button
          onClick={() => onViewChange('screenplay')}
          className={cn(
            'px-3 py-1.5 text-sm font-medium transition-colors relative',
            activeView === 'screenplay'
              ? 'text-primary'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          Editor
          {activeView === 'screenplay' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
          )}
        </button>
      </div>

      <div className="text-xs text-muted-foreground">
        {wordCount} words : {pageCount} pg
      </div>
    </div>
  );
}