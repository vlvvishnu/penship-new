import { useState, useRef, useEffect } from 'react';
import { Plus, ChevronDown, FileText, FileEdit, Loader2 } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { cn } from '@/lib/utils';

type ScriptType = 'script' | 'super_doc';

interface NewScriptButtonProps {
  onCreate: (type: ScriptType) => void;
  creating: boolean;
}

export function NewScriptButton({ onCreate, creating }: NewScriptButtonProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        buttonRef.current &&
        !buttonRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };

    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [dropdownOpen]);

  // Keyboard nav
  const handleKeyDown = (e: React.KeyboardEvent, action: () => void) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      action();
    }
    if (e.key === 'Escape') {
      setDropdownOpen(false);
    }
  };

  const handleMainClick = () => {
    if (!creating) {
      onCreate('script');
    }
  };

  const handleDropdownToggle = () => {
    if (!creating) {
      setDropdownOpen(!dropdownOpen);
    }
  };

  const handleSelectType = (type: ScriptType) => {
    setDropdownOpen(false);
    onCreate(type);
  };

  return (
    <div className="relative" ref={buttonRef}>
      {/* Split Button Container */}
      <div className="flex rounded-lg overflow-hidden shadow-sm">
        {/* Main Button - creates Script */}
        <Button
          onClick={handleMainClick}
          onKeyDown={(e) => handleKeyDown(e, handleMainClick)}
          disabled={creating}
          size="lg"
          className="rounded-r-none border-r border-primary-foreground/20 pr-3"
        >
          {creating ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <>
              <Plus className="w-4 h-4 mr-2" />
              New Script
            </>
          )}
        </Button>

        {/* Dropdown Toggle */}
        <Button
          onClick={handleDropdownToggle}
          onKeyDown={(e) => handleKeyDown(e, handleDropdownToggle)}
          disabled={creating}
          size="lg"
          className="rounded-l-none px-2"
          aria-haspopup="true"
          aria-expanded={dropdownOpen}
        >
          <ChevronDown className={cn("w-4 h-4 transition-transform", dropdownOpen && "rotate-180")} />
        </Button>
      </div>

      {/* Dropdown Menu */}
      {dropdownOpen && (
        <div
          ref={dropdownRef}
          className="absolute left-0 mt-2 w-72 bg-card border border-border rounded-lg shadow-lg z-50 overflow-hidden"
        >
          <div className="py-1">
            {/* Script Option */}
            <button
              onClick={() => handleSelectType('script')}
              onKeyDown={(e) => handleKeyDown(e, () => handleSelectType('script'))}
              className="w-full px-4 py-3 text-left hover:bg-muted transition-colors flex items-start gap-3 focus:outline-none focus:bg-muted"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                <FileText className="w-5 h-5 text-primary" />
              </div>
              <div>
                <div className="font-medium text-foreground">Script</div>
                <div className="text-sm text-muted-foreground mt-0.5">
                  Screenplay with scene headings, dialogue, etc.
                </div>
              </div>
            </button>

            <div className="border-t border-border" />

            {/* Super Doc Option */}
            <button
              onClick={() => handleSelectType('super_doc')}
              onKeyDown={(e) => handleKeyDown(e, () => handleSelectType('super_doc'))}
              className="w-full px-4 py-3 text-left hover:bg-muted transition-colors flex items-start gap-3 focus:outline-none focus:bg-muted"
            >
              <div className="w-10 h-10 rounded-lg bg-accent/50 flex items-center justify-center flex-shrink-0 mt-0.5">
                <FileEdit className="w-5 h-5 text-accent-foreground" />
              </div>
              <div>
                <div className="font-medium text-foreground">Super Doc</div>
                <div className="text-sm text-muted-foreground mt-0.5">
                  Full-page free document, no screenplay sections.
                </div>
              </div>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}