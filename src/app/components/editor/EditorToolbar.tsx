import { Button } from '@/app/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/components/ui/select';
import { Bold, Italic, Underline, Undo2, Redo2 } from 'lucide-react';
import { ElementType, FONT_OPTIONS, ELEMENT_TYPE_LABELS } from '@/types/screenplay';
import { LanguageDropdown, Language, InputMode } from '@/app/components/editor/LanguageDropdown';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/app/components/ui/tooltip';
import { cn } from '@/lib/utils';

interface EditorToolbarProps {
  font: string;
  fontSize: number;
  onFontChange: (font: string) => void;
  onFontSizeChange: (size: number) => void;
  isBold: boolean;
  isItalic: boolean;
  isUnderline: boolean;
  onFormatText: (command: 'bold' | 'italic' | 'underline') => void;
  language: Language;
  inputMode: InputMode;
  onLanguageChange: (lang: Language, mode: InputMode) => void;
  isScript: boolean;
  currentElement: ElementType;
  onAddElement: (type: ElementType) => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  hidden?: boolean;
}

const ELEMENT_BUTTONS: { type: ElementType; label: string; shortcut: string }[] = [
  { type: 'scene-heading', label: 'Scene', shortcut: 'S' },
  { type: 'action', label: 'Action', shortcut: 'A' },
  { type: 'character', label: 'Character', shortcut: 'C' },
  { type: 'dialogue', label: 'Dialogue', shortcut: 'D' },
  { type: 'transition', label: 'Transition', shortcut: 'T' },
  { type: 'quote', label: 'Quote', shortcut: 'Q' },
  { type: 'description', label: 'Desc', shortcut: 'E' },
];

export function EditorToolbar({
  font,
  fontSize,
  onFontChange,
  onFontSizeChange,
  isBold,
  isItalic,
  isUnderline,
  onFormatText,
  language,
  inputMode,
  onLanguageChange,
  isScript,
  currentElement,
  onAddElement,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  hidden = false,
}: EditorToolbarProps) {
  if (hidden) return null;

  return (
    <div className="fixed top-12 left-0 right-0 z-[200] border-b shadow-sm" style={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
      {/* Desktop: 3-section layout with absolutely centered screenplay buttons */}
      <div className="hidden xl:block h-[44px] px-4 relative">
        {/* LEFT SIDE - Font, Size, B/I/U, Language */}
        <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2">
          <Select value={font} onValueChange={onFontChange}>
            <SelectTrigger className="w-28 h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="z-[250]">
              {FONT_OPTIONS.map(f => (
                <SelectItem key={f.value} value={f.value} className="text-xs" style={{ fontFamily: f.value }}>
                  {f.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={String(fontSize)} onValueChange={(v) => onFontSizeChange(Number(v))}>
            <SelectTrigger className="w-16 h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="z-[250]">
              {[10, 11, 12, 13, 14, 16, 18].map(s => (
                <SelectItem key={s} value={String(s)} className="text-xs">{s}pt</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="w-px h-6 bg-border mx-1" />

          <Button 
            variant="ghost" 
            size="icon"
            className={cn("h-8 w-8", isBold && "bg-muted")}
            onClick={() => onFormatText('bold')}
          >
            <Bold className="w-4 h-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon"
            className={cn("h-8 w-8", isItalic && "bg-muted")}
            onClick={() => onFormatText('italic')}
          >
            <Italic className="w-4 h-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon"
            className={cn("h-8 w-8", isUnderline && "bg-muted")}
            onClick={() => onFormatText('underline')}
          >
            <Underline className="w-4 h-4" />
          </Button>

          <div className="w-px h-6 bg-border mx-1" />

          <LanguageDropdown
            language={language}
            inputMode={inputMode}
            onLanguageChange={onLanguageChange}
          />
        </div>

        {/* CENTER - Screenplay element buttons, absolutely centered on viewport */}
        {isScript && (
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-1">
            {ELEMENT_BUTTONS.map(({ type, label, shortcut }) => (
              <Tooltip key={type}>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onAddElement(type)}
                    className={cn(
                      "text-xs h-9 px-3 font-medium transition-all duration-200 rounded-md",
                      currentElement === type 
                        ? "bg-muted/80 text-foreground border-b-2 border-foreground/30" 
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                    )}
                  >
                    {label}
                  </Button>
                </TooltipTrigger>
                <TooltipContent className="z-[250]">Alt+{shortcut}</TooltipContent>
              </Tooltip>
            ))}
          </div>
        )}

        {/* RIGHT SIDE - Undo/Redo */}
        <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-4">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon"
                className="h-8 w-8"
                onClick={onUndo}
                disabled={!canUndo}
              >
                <Undo2 className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent className="z-[250]">Undo (⌘Z)</TooltipContent>
          </Tooltip>
          
          <Tooltip>
            <TooltipTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon"
                className="h-8 w-8"
                onClick={onRedo}
                disabled={!canRedo}
              >
                <Redo2 className="w-4 h-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent className="z-[250]">Redo (⌘Y)</TooltipContent>
          </Tooltip>
        </div>
      </div>

      {/* Tablet/Mobile: Single-row centered layout (< 1200px) */}
      <div className="flex xl:hidden items-center justify-center overflow-x-auto">
        <div className="flex items-center gap-2">
          <Select value={font} onValueChange={onFontChange}>
            <SelectTrigger className="w-28 h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="z-[250]">
              {FONT_OPTIONS.map(f => (
                <SelectItem key={f.value} value={f.value} className="text-xs" style={{ fontFamily: f.value }}>
                  {f.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={String(fontSize)} onValueChange={(v) => onFontSizeChange(Number(v))}>
            <SelectTrigger className="w-16 h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="z-[250]">
              {[10, 11, 12, 13, 14, 16, 18].map(s => (
                <SelectItem key={s} value={String(s)} className="text-xs">{s}pt</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="w-px h-6 bg-border mx-1" />

          <Button 
            variant="ghost" 
            size="icon"
            className={cn("h-8 w-8", isBold && "bg-muted")}
            onClick={() => onFormatText('bold')}
          >
            <Bold className="w-4 h-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon"
            className={cn("h-8 w-8", isItalic && "bg-muted")}
            onClick={() => onFormatText('italic')}
          >
            <Italic className="w-4 h-4" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon"
            className={cn("h-8 w-8", isUnderline && "bg-muted")}
            onClick={() => onFormatText('underline')}
          >
            <Underline className="w-4 h-4" />
          </Button>

          <div className="w-px h-6 bg-border mx-1" />

          <LanguageDropdown
            language={language}
            inputMode={inputMode}
            onLanguageChange={onLanguageChange}
          />

          {isScript && (
            <>
              <div className="w-px h-6 bg-border mx-2" />
              <div className="flex items-center gap-1">
                {ELEMENT_BUTTONS.map(({ type, label, shortcut }) => (
                  <Tooltip key={type}>
                    <TooltipTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onAddElement(type)}
                        className={cn(
                          "text-xs h-8 px-3 font-medium transition-all duration-200 rounded-md",
                          currentElement === type 
                            ? "bg-muted/80 text-foreground border-b-2 border-foreground/30" 
                            : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                        )}
                      >
                        {label}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent className="z-[250]">Alt+{shortcut}</TooltipContent>
                  </Tooltip>
                ))}
              </div>
            </>
          )}

          <div className="w-px h-6 bg-border mx-2" />
          <div className="flex items-center gap-1">
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon"
                  className="h-8 w-8"
                  onClick={onUndo}
                  disabled={!canUndo}
                >
                  <Undo2 className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent className="z-[250]">Undo (⌘Z)</TooltipContent>
            </Tooltip>
            
            <Tooltip>
              <TooltipTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon"
                  className="h-8 w-8"
                  onClick={onRedo}
                  disabled={!canRedo}
                >
                  <Redo2 className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent className="z-[250]">Redo (⌘Y)</TooltipContent>
            </Tooltip>
          </div>
        </div>
      </div>
    </div>
  );
}