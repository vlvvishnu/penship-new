import { FileText, ScrollText } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/app/components/ui/tooltip';

export type PanelView = 'title-page' | 'screenplay';

interface FloatingLeftCTAProps {
  activeView: PanelView;
  onViewChange: (view: PanelView) => void;
  hideUI?: boolean;
  isScript?: boolean; // Hide title page for Super Doc
}

export function FloatingLeftCTA({
  activeView,
  onViewChange,
  hideUI = false,
  isScript = true,
}: FloatingLeftCTAProps) {
  return (
    <div
      className={cn(
        "fixed left-3 top-1/2 -translate-y-1/2 z-[100]",
        "flex flex-col gap-2 p-2",
        "rounded-lg shadow-lg",
        "transition-all duration-200",
        hideUI
          ? "bg-card/60 backdrop-blur-lg border border-border/30"
          : "bg-card/90 backdrop-blur-md border border-border"
      )}
    >
      {/* Title Page Button - Only show for scripts */}
      {isScript && (
        <Tooltip delayDuration={200}>
          <TooltipTrigger asChild>
            <button
              onClick={() => onViewChange('title-page')}
              className={cn(
                "w-10 h-10 flex items-center justify-center rounded-lg transition-all",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                activeView === 'title-page' 
                  ? "bg-primary text-primary-foreground shadow-sm" 
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              )}
            >
              <FileText className="w-5 h-5" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="right">Title Page</TooltipContent>
        </Tooltip>
      )}

      {/* Screenplay Button */}
      <Tooltip delayDuration={200}>
        <TooltipTrigger asChild>
          <button
            onClick={() => onViewChange('screenplay')}
            className={cn(
              "w-10 h-10 flex items-center justify-center rounded-lg transition-all",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              activeView === 'screenplay' 
                ? "bg-primary text-primary-foreground shadow-sm" 
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            )}
          >
            <ScrollText className="w-5 h-5" />
          </button>
        </TooltipTrigger>
        <TooltipContent side="right">Screenplay Editor</TooltipContent>
      </Tooltip>
    </div>
  );
}