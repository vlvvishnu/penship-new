import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface WordPageCounterProps {
  wordCount: number;
  pageCount: number;
  className?: string;
  hideUI?: boolean;
}

export function WordPageCounter({ wordCount, pageCount, className, hideUI = false }: WordPageCounterProps) {
  return (
    <div
      className={cn(
        "fixed bottom-5 right-5 z-[150]",
        "flex items-center gap-2 px-4 py-2.5 rounded-lg",
        "text-xs",
        "transition-all duration-200",
        hideUI
          ? "bg-card/60 backdrop-blur-lg border border-border/30 text-muted-foreground"
          : "bg-card/90 backdrop-blur-md border border-border shadow-lg text-muted-foreground",
        className
      )}
    >
      <Check className="w-3.5 h-3.5 text-primary" />
      <span>{wordCount} words · {pageCount} pg</span>
    </div>
  );
}
