import { Button } from '@/app/components/ui/button';
import { 
  List, 
  Users, 
  Settings, 
  History,
  FileText,
  BookOpen,
  Layers
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface MoreOptionsPanelProps {
  onOpenVersionHistory: () => void;
  className?: string;
}

interface MoreOption {
  id: string;
  label: string;
  icon: React.ElementType;
  action: string;
  disabled?: boolean;
}

const moreOptions: MoreOption[] = [
  { id: 'version-history', label: 'Version History', icon: History, action: 'version-history' },
  { id: 'outline', label: 'Outline', icon: List, action: 'outline', disabled: true },
  { id: 'characters', label: 'Characters', icon: Users, action: 'characters', disabled: true },
  { id: 'scenes', label: 'Scenes', icon: Layers, action: 'scenes', disabled: true },
  { id: 'notes', label: 'Notes', icon: BookOpen, action: 'notes', disabled: true },
  { id: 'settings', label: 'Settings', icon: Settings, action: 'settings', disabled: true },
];

export function MoreOptionsPanel({ onOpenVersionHistory, className }: MoreOptionsPanelProps) {
  const handleOptionClick = (action: string) => {
    if (action === 'version-history') {
      onOpenVersionHistory();
    }
  };

  return (
    <div className={cn("flex flex-col h-full", className)}>
      <div className="p-4 border-b border-border">
        <h3 className="font-semibold text-sm text-foreground">More Options</h3>
        <p className="text-xs text-muted-foreground mt-1">Additional tools and settings</p>
      </div>
      
      <div className="flex-1 overflow-auto p-3 space-y-1">
        {moreOptions.map((option) => {
          const Icon = option.icon;
          return (
            <Button
              key={option.id}
              variant="ghost"
              className={cn(
                "w-full justify-start gap-3 h-11",
                option.disabled && "opacity-50 cursor-not-allowed"
              )}
              onClick={() => !option.disabled && handleOptionClick(option.action)}
              disabled={option.disabled}
            >
              <Icon className="w-4 h-4" />
              <span className="text-sm">{option.label}</span>
              {option.disabled && (
                <span className="ml-auto text-[10px] px-1.5 py-0.5 bg-muted rounded text-muted-foreground">
                  Soon
                </span>
              )}
            </Button>
          );
        })}
      </div>
    </div>
  );
}
