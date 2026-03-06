import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/app/components/ui/dialog';
import { cn } from '@/lib/utils';

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const shortcuts = [
  {
    category: 'Element Types',
    items: [
      { keys: ['Alt', 'S'], description: 'Scene Heading' },
      { keys: ['Alt', 'A'], description: 'Action' },
      { keys: ['Alt', 'C'], description: 'Character' },
      { keys: ['Alt', 'D'], description: 'Dialogue' },
      { keys: ['Alt', 'T'], description: 'Transition' },
      { keys: ['Alt', 'Q'], description: 'Quote' },
      { keys: ['Alt', 'E'], description: 'Description' },
    ],
  },
  {
    category: 'Text Formatting',
    items: [
      { keys: ['Ctrl', 'B'], description: 'Bold', mac: ['⌘', 'B'] },
      { keys: ['Ctrl', 'I'], description: 'Italic', mac: ['⌘', 'I'] },
      { keys: ['Ctrl', 'U'], description: 'Underline', mac: ['⌘', 'U'] },
    ],
  },
  {
    category: 'Editing',
    items: [
      { keys: ['Ctrl', 'Z'], description: 'Undo', mac: ['⌘', 'Z'] },
      { keys: ['Ctrl', 'Y'], description: 'Redo', mac: ['⌘', 'Y'] },
      { keys: ['Enter'], description: 'New Element' },
      { keys: ['Backspace'], description: 'Delete Empty Element' },
    ],
  },
  {
    category: 'View & Export',
    items: [
      { keys: ['Alt', 'H'], description: 'Toggle Hide UI' },
      { keys: ['Ctrl', 'Shift', 'E'], description: 'Export PDF', mac: ['⌘', 'Shift', 'E'] },
      { keys: ['Ctrl', 'S'], description: 'Save', mac: ['⌘', 'S'] },
    ],
  },
  {
    category: 'Transliteration',
    items: [
      { keys: ['Tab'], description: 'Accept Top Suggestion' },
      { keys: ['Enter'], description: 'Accept Top Suggestion' },
      { keys: ['1-5'], description: 'Select Suggestion' },
      { keys: ['Esc'], description: 'Close Suggestions' },
    ],
  },
];

export function ShortcutsModal({ isOpen, onClose }: ShortcutsModalProps) {
  const isMac = typeof navigator !== 'undefined' && navigator.platform.toUpperCase().indexOf('MAC') >= 0;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Keyboard Shortcuts</DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Press <kbd className="px-1.5 py-0.5 bg-muted rounded text-xs">?</kbd> to toggle this help
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          {shortcuts.map((section) => (
            <div key={section.category}>
              <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">
                {section.category}
              </h3>
              <div className="space-y-2">
                {section.items.map((item, idx) => {
                  const displayKeys = isMac && item.mac ? item.mac : item.keys;
                  return (
                    <div
                      key={idx}
                      className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <span className="text-sm text-foreground">{item.description}</span>
                      <div className="flex items-center gap-1">
                        {displayKeys.map((key, keyIdx) => (
                          <kbd
                            key={keyIdx}
                            className={cn(
                              "px-2 py-1 text-xs font-semibold rounded",
                              "bg-muted border border-border shadow-sm",
                              "text-foreground min-w-[28px] text-center"
                            )}
                          >
                            {key}
                          </kbd>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}