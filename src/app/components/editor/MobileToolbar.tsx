import { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  MoreVertical, 
  Bold, 
  Italic, 
  Underline, 
  Undo, 
  Redo,
  Sun,
  Moon,
  Shield,
  ShieldCheck,
  Loader2,
  EyeOff,
  History,
  Keyboard,
  Share2,
  FileDown,
  Plus,
  Palette,
  Globe,
  ChevronRight,
} from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { AutoSizeInput } from '@/app/components/ui/auto-size-input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/app/components/ui/dropdown-menu';
import { SaveIndicator } from './SaveIndicator';
import { LanguageDropdown } from './LanguageDropdown';
import { ElementType, ELEMENT_TYPE_LABELS, FONT_OPTIONS } from '@/types/screenplay';
import { cn } from '@/lib/utils';

interface MobileToolbarProps {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  saving: boolean;
  onSave: () => void;
  onAddElement: (type: ElementType, content?: string) => void;
  onOpenCopyright: () => void;
  copyrightStatus: string | null;
  copyrightLoading: boolean;
  font?: string;
  onFontChange?: (font: string) => void;
  onFormatText?: (command: 'bold' | 'italic' | 'underline') => void;
  isBold?: boolean;
  isItalic?: boolean;
  isUnderline?: boolean;
  currentElement?: ElementType;
  isScript?: boolean;
  title?: string;
  onTitleChange?: (title: string) => void;
  showFormatToolbar?: boolean;
  saveStatus?: 'saving' | 'saved' | 'unsaved' | 'error';
  lastSaved?: Date;
  onOpenVersionHistory?: () => void;
  onHideUI?: () => void;
  onShowKeyboardShortcuts?: () => void;
  onShare?: () => void;
  onExportPDF?: () => void;
  onLanguageClick?: () => void;
  colorMode?: 'colored' | 'black-and-white';
  onColorModeChange?: (mode: 'colored' | 'black-and-white') => void;
  language?: 'en' | 'ta' | 'te' | 'hi';
  inputMode?: 'native' | 'transliteration';
  onLanguageChange?: (language: 'en' | 'ta' | 'te' | 'hi', inputMode: 'native' | 'transliteration') => void;
}

const ELEMENT_TYPES: { type: ElementType; label: string }[] = [
  { type: 'scene-heading', label: 'Scene' },
  { type: 'action', label: 'Action' },
  { type: 'character', label: 'Character' },
  { type: 'dialogue', label: 'Dialogue' },
  { type: 'transition', label: 'Transition' },
  { type: 'quote', label: 'Quote' },
  { type: 'description', label: 'Description' },
];

const LANGUAGE_LABELS: Record<string, string> = {
  'en': 'English',
  'ta': 'தமிழ் (Tamil)',
  'te': 'తెలుగు (Telugu)',
  'hi': 'हिन्दी (Hindi)',
};

export function MobileToolbar({
  theme,
  toggleTheme,
  saving,
  onSave,
  onAddElement,
  onOpenCopyright,
  copyrightStatus,
  copyrightLoading,
  font = 'Courier Prime',
  onFontChange,
  onFormatText,
  isBold = false,
  isItalic = false,
  isUnderline = false,
  currentElement = 'action',
  isScript = true,
  title = 'Untitled Script',
  onTitleChange,
  showFormatToolbar = true,
  saveStatus,
  lastSaved,
  onOpenVersionHistory,
  onHideUI,
  onShowKeyboardShortcuts,
  onShare,
  onExportPDF,
  onLanguageClick,
  colorMode,
  onColorModeChange,
  language,
  inputMode,
  onLanguageChange,
}: MobileToolbarProps) {
  const [addOpen, setAddOpen] = useState(false);
  const [elementOpen, setElementOpen] = useState(false);

  const handleAdd = (type: ElementType) => {
    if (type === 'quote') {
      onAddElement(type, '│\n│ "Your quote here"\n│   - Author');
    } else {
      onAddElement(type);
    }
    setAddOpen(false);
    setElementOpen(false);
  };

  const getElementLabel = (type: ElementType) => {
    const found = ELEMENT_TYPES.find(e => e.type === type);
    return found?.label || 'Action';
  };

  return (
    <div className="sticky top-0 z-50 bg-card border-b border-border">
      {/* Top bar: Back Arrow | File Name + Type Tag | Auto Save | More Button */}
      <div className="flex items-center justify-between px-3 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <Link to="/dashboard">
            <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div className="flex items-center gap-1">
            <input
              type="text"
              value={title}
              onChange={(e) => onTitleChange?.(e.target.value)}
              className="border-0 bg-transparent font-semibold text-sm h-7 px-1 focus-visible:outline-none focus-visible:ring-0 w-[100px] truncate"
              placeholder="Untitled"
            />
            <span className="text-[10px] px-1.5 py-0.5 bg-muted rounded-sm text-muted-foreground shrink-0 whitespace-nowrap">
              {isScript ? 'Script' : 'Super Doc'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Auto Save Indicator */}
          {saveStatus && (
            <SaveIndicator 
              status={saveStatus} 
              lastSaved={lastSaved}
              className="text-xs"
            />
          )}
          
          {/* More Button */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
              >
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 bg-popover border-border z-[100]">
              <DropdownMenuItem onClick={toggleTheme}>
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 mr-2" />
                ) : (
                  <Moon className="w-4 h-4 mr-2" />
                )}
                {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => document.execCommand('undo')}>
                <Undo className="w-4 h-4 mr-2" />
                Undo
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => document.execCommand('redo')}>
                <Redo className="w-4 h-4 mr-2" />
                Redo
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {onLanguageChange && language && inputMode && (
                <>
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center px-2 pointer-events-none">
                      <Globe className="w-4 h-4 mr-2" />
                      <span className="text-sm">{LANGUAGE_LABELS[language] || 'English'}</span>
                    </div>
                    <div className="opacity-0">
                      <LanguageDropdown
                        language={language}
                        inputMode={inputMode}
                        onLanguageChange={onLanguageChange}
                      />
                    </div>
                  </div>
                  <DropdownMenuSeparator />
                </>
              )}
              {/* Color Mode Section */}
              {onColorModeChange && (
                <>
                  <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                    Color Mode
                  </div>
                  <DropdownMenuItem onClick={() => onColorModeChange('colored')}>
                    <Palette className="w-4 h-4 mr-2" />
                    <span>Colored</span>
                    {colorMode === 'colored' && <span className="ml-auto text-primary">✓</span>}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => onColorModeChange('black-and-white')}>
                    <Palette className="w-4 h-4 mr-2" />
                    <span>Black & White</span>
                    {colorMode === 'black-and-white' && <span className="ml-auto text-primary">✓</span>}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                </>
              )}
              <DropdownMenuItem onClick={onHideUI}>
                <EyeOff className="w-4 h-4 mr-2" />
                Hide UI
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onOpenCopyright}>
                {copyrightLoading ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : copyrightStatus === 'protected' ? (
                  <ShieldCheck className="w-4 h-4 mr-2 text-green-500" />
                ) : (
                  <Shield className="w-4 h-4 mr-2" />
                )}
                Copyright Protection
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onOpenVersionHistory}>
                <History className="w-4 h-4 mr-2" />
                Version History
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onShowKeyboardShortcuts}>
                <Keyboard className="w-4 h-4 mr-2" />
                Keyboard Shortcuts
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onShare}>
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onExportPDF}>
                <FileDown className="w-4 h-4 mr-2" />
                Export PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Second row: Font | B/I/U | Undo/Redo | Element Dropdown (for scripts) */}
      {showFormatToolbar && (
        <div className="flex items-center justify-between px-3 py-2 border-t border-border/50">
          <div className="flex items-center gap-2">
            {onFontChange && (
              <Select value={font} onValueChange={onFontChange}>
                <SelectTrigger className="w-24 h-7 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FONT_OPTIONS.map(f => (
                    <SelectItem key={f.value} value={f.value} className="text-xs" style={{ fontFamily: f.value }}>
                      {f.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {onFormatText && (
              <>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => onFormatText('bold')}
                  className={`h-7 w-7 ${isBold ? 'toolbar-active' : ''}`}
                >
                  <Bold className="w-3.5 h-3.5" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => onFormatText('italic')}
                  className={`h-7 w-7 ${isItalic ? 'toolbar-active' : ''}`}
                >
                  <Italic className="w-3.5 h-3.5" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => onFormatText('underline')}
                  className={`h-7 w-7 ${isUnderline ? 'toolbar-active' : ''}`}
                >
                  <Underline className="w-3.5 h-3.5" />
                </Button>
                <div className="w-px h-5 bg-border mx-1" />
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => document.execCommand('undo')}
                  className="h-7 w-7"
                >
                  <Undo className="w-3.5 h-3.5" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => document.execCommand('redo')}
                  className="h-7 w-7"
                >
                  <Redo className="w-3.5 h-3.5" />
                </Button>
              </>
            )}
          </div>

          {/* Element Type Dropdown for Scripts */}
          {isScript && (
            <DropdownMenu open={elementOpen} onOpenChange={setElementOpen}>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="outline" 
                  size="sm"
                  className="h-8 px-3 text-xs gap-1.5 min-w-[100px] justify-between"
                >
                  <span>{getElementLabel(currentElement)}</span>
                  <svg className="w-3 h-3 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-44 bg-popover border border-border z-50"
              >
                {ELEMENT_TYPES.map(({ type, label }) => (
                  <DropdownMenuItem
                    key={type}
                    onClick={() => handleAdd(type)}
                    className={cn(
                      "cursor-pointer",
                      currentElement === type && "bg-muted"
                    )}
                  >
                    {label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {/* Add Section for non-scripts or as secondary action */}
          {/* Removed "Add Section" button from mobile SuperDoc toolbar */}
        </div>
      )}
    </div>
  );
}

export function MobileAddSection({
  onAddElement,
}: {
  onAddElement: (type: ElementType, content?: string) => void;
}) {
  // This component is now replaced by the inline dropdown in MobileToolbar
  // Keeping for backwards compatibility but rendering nothing
  return null;
}