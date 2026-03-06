import { Button } from '@/app/components/ui/button';
import { AutoSizeInput } from '@/app/components/ui/auto-size-input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/components/ui/select';
import { Separator } from '@/app/components/ui/separator';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/app/components/ui/popover';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from '@/app/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { TitlePageEditor, TitlePageData } from '@/app/components/editor/TitlePageEditor';
import { MultiPagePaperEditor } from '@/app/components/editor/MultiPagePaperEditor';
import { RichTextSuperDocEditor } from '@/app/components/editor/RichTextSuperDocEditor';
import { CopyrightModal } from '@/app/components/editor/CopyrightModal';
import { ShareDialog } from '@/app/components/ShareDialog';
import { FloatingLeftCTA, PanelView } from '@/app/components/editor/FloatingLeftCTA';
import { WordPageCounter } from '@/app/components/editor/WordPageCounter';
import { MoreOptionsPanel } from '@/app/components/editor/MoreOptionsPanel';
import { VersionHistoryTab } from '@/app/components/editor/VersionHistoryTab';
import { ShortcutsModal } from '@/app/components/editor/ShortcutsModal';
import { SaveIndicator } from '@/app/components/editor/SaveIndicator';
import { MobileToolbar } from '@/app/components/editor/MobileToolbar';
import { MobileViewTabs } from '@/app/components/editor/MobileViewTabs';
import { LanguageDropdown, Language, InputMode } from '@/app/components/editor/LanguageDropdown';
import { TooltipProvider } from '@/app/components/ui/tooltip';
import { useIsMobile } from '@/hooks/use-mobile';
import { getDraft, saveDraft } from '@/lib/indexeddb';
import { countWords, estimatePages, generateId } from '@/lib/screenplay-utils';
import { exportScriptAsPDF } from '@/app/utils/exportPDF';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import type { ScriptElement } from '@/types/screenplay';
import {
  ArrowLeft,
  Bold,
  Italic,
  Underline,
  Eye,
  EyeOff,
  MoreVertical,
  Keyboard,
  Sun,
  Moon,
  Share2,
  FileDown,
  Loader2,
  Shield,
  ShieldCheck,
  Undo,
  Redo,
  Palette,
  Settings2,
  type LucideIcon
} from 'lucide-react';

type ElementType = 'scene-heading' | 'action' | 'character' | 'dialogue' | 'parenthetical' | 'transition' | 'quote' | 'description';

const FONT_OPTIONS = [
  { label: 'Courier Prime', value: 'Courier Prime' },
  { label: 'Courier New', value: 'Courier New, monospace' },
  { label: 'Times New Roman', value: 'Times New Roman, serif' },
  { label: 'Arial', value: 'Arial, sans-serif' },
  { label: 'Helvetica', value: 'Helvetica, sans-serif' },
];

const COLOR_PALETTE = [
  '#000000', '#424242', '#636363', '#9C9C9C', '#CED4D9', '#EFEFEF', '#F7F7F7', '#FFFFFF',
  '#FF0000', '#FF9C00', '#FFFF00', '#00FF00', '#00FFFF', '#0000FF', '#9C00FF', '#FF00FF',
  '#F4CCCC', '#FCE5CD', '#FFF2CC', '#D9EAD3', '#D0E0E3', '#CFE2F3', '#D9D2E9', '#EAD1DC',
  '#EA9999', '#F9CB9C', '#FFE599', '#B6D7A8', '#A2C4C9', '#9FC5E8', '#B4A7D6', '#D5A6BD',
  '#E06666', '#F6B26B', '#FFD966', '#93C47D', '#76A5AF', '#6FA8DC', '#8E7CC3', '#C27BA0',
  '#CC0000', '#E69138', '#F1C232', '#6AA84F', '#45818E', '#3D85C6', '#674EA7', '#A64D79',
  '#990000', '#B45F06', '#BF9000', '#38761D', '#134F5C', '#0B5394', '#351C75', '#741B47',
  '#660000', '#783F04', '#7F6000', '#274E13', '#0C343D', '#073763', '#20124D', '#4C1130',
];

type ScriptType = 'script' | 'super_doc';
type SaveStatus = 'saving' | 'saved' | 'unsaved' | 'error';

const DEFAULT_TITLE_PAGE: TitlePageData = {
  title: 'UNTITLED',
  writtenBy: 'Author Name',
  draft: 'V1.0',
  date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
  contact: 'email@example.com',
  showCopyright: true,
  includeTitlePage: true,
};

export default function Editor() {
  const { id } = useParams<{ id: string }>();
  const { user, session, loading: authLoading } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const { toast } = useToast();
  const isMobile = useIsMobile();
  
  // Document state
  const [currentView, setCurrentView] = useState<PanelView>('screenplay');
  const [title, setTitle] = useState('Untitled Script');
  const [docType, setDocType] = useState<ScriptType>('script');
  const [elements, setElements] = useState<ScriptElement[]>([]);
  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');
  const [lastSaved, setLastSaved] = useState<Date | undefined>(undefined);
  
  // Editor state
  const [font, setFont] = useState('Courier Prime');
  const [fontSize, setFontSize] = useState(12);
  const [currentElement, setCurrentElement] = useState<ElementType>('action');
  const [focusedElementId, setFocusedElementId] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>('en');
  const [inputMode, setInputMode] = useState<InputMode>('native');
  
  // UI state
  const [hideUI, setHideUI] = useState(false);
  const [showCopyrightModal, setShowCopyrightModal] = useState(false);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [copyrightStatus, setCopyrightStatus] = useState<string | null>(null);
  const [copyrightLoading, setCopyrightLoading] = useState(false);
  const [titlePage, setTitlePage] = useState<TitlePageData>(DEFAULT_TITLE_PAGE);
  const [colorMode, setColorMode] = useState<'colored' | 'black-and-white'>('colored');
  const [superDocToolbarOpen, setSuperDocToolbarOpen] = useState(true); // SuperDoc toolbar toggle
  const [textColor, setTextColor] = useState('#000000'); // Text color state
  
  const saveTimeoutRef = useRef<NodeJS.Timeout>();
  const editorRef = useRef<HTMLDivElement>(null);

  // Auth check
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  // Load script
  useEffect(() => {
    if (user && id) {
      loadScript();
    }
  }, [user, id]);

  const loadScript = async () => {
    if (!id || !user) return;
    
    try {
      const draft = await getDraft(id);
      if (draft) {
        setTitle(draft.title);
        setDocType(draft.type as ScriptType);
        setElements(draft.content);
        setCopyrightStatus(draft.copyright_status);
        if (draft.metadata?.titlePage) {
          setTitlePage(draft.metadata.titlePage);
        }
        if (draft.metadata?.font) {
          setFont(draft.metadata.font);
        }
        if (draft.metadata?.fontSize) {
          setFontSize(draft.metadata.fontSize);
        }
      }
    } catch (error) {
      console.error('Failed to load script:', error);
      toast({
        title: 'Error',
        description: 'Failed to load script',
        variant: 'destructive'
      });
    }
    setLoading(false);
  };

  // Save script
  const saveScript = useCallback(async () => {
    if (!id || !user) return;
    
    setSaveStatus('saving');
    try {
      const wordCount = countWords(elements);
      const pageCount = estimatePages(elements);
      
      const scriptData = {
        id,
        user_id: user.id,
        title,
        type: docType,
        content: elements,
        word_count: wordCount,
        page_count: pageCount,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        copyright_status: copyrightStatus,
        metadata: {
          titlePage,
          font,
          fontSize,
        },
      };

      // 1. Save to IndexedDB FIRST (always works offline)
      await saveDraft(scriptData);
      
      // 2. Sync to Supabase Database DIRECTLY (no server!)
      try {
        const { error } = await supabase
          .from('scripts')
          .upsert({
            id,
            user_id: user.id,
            title,
            type: docType,
            content: elements,
            word_count: wordCount,
            page_count: pageCount,
            title_page: titlePage,
            copyright_status: copyrightStatus,
            updated_at: new Date().toISOString(),
          });

        if (error) {
          // Check if error is because table doesn't exist
          if (error.message.includes('does not exist') || 
              error.message.includes('could not find') ||
              error.message.includes('schema cache')) {
            console.error('🚨 DATABASE NOT SET UP! Run /QUICK_FIX.md script in Supabase SQL Editor');
          }
          console.warn('⚠️ Supabase sync failed:', error.message);
        } else {
          console.log('✅ Synced to Supabase!');
        }
      } catch (dbError) {
        console.warn('⚠️ Database unavailable');
      }
      
      setSaveStatus('saved');
      setLastSaved(new Date());
    } catch (error) {
      console.error('Save error:', error);
      setSaveStatus('error');
      toast({
        title: 'Error',
        description: 'Failed to save script',
        variant: 'destructive'
      });
    }
  }, [id, user, title, docType, elements, copyrightStatus, titlePage, font, fontSize]);

  // Debounced save
  const debouncedSave = useCallback(() => {
    setSaveStatus('unsaved');
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    saveTimeoutRef.current = setTimeout(() => {
      saveScript();
    }, 1000);
  }, [saveScript]);

  // Auto-save on changes
  useEffect(() => {
    if (elements.length > 0 || title !== 'Untitled Script') {
      debouncedSave();
    }
  }, [elements, title, debouncedSave]);

  // Element management
  const addElement = (type: ElementType, content?: string) => {
    const newElement: ScriptElement = {
      id: generateId(),
      type,
      content: content || '',
      metadata: {},
    };
    
    // If there's a focused element, insert below it
    if (focusedElementId) {
      const focusedIndex = elements.findIndex(el => el.id === focusedElementId);
      if (focusedIndex !== -1) {
        const newElements = [...elements];
        newElements.splice(focusedIndex + 1, 0, newElement);
        setElements(newElements);
        setCurrentElement(type);
        // Focus the new element after a short delay
        setTimeout(() => {
          const newElementDiv = document.querySelector(`[data-element-id="${newElement.id}"]`) as HTMLElement;
          if (newElementDiv) {
            newElementDiv.focus();
          }
        }, 10);
        return;
      }
    }
    
    // Otherwise, add to the end
    setElements([...elements, newElement]);
    setCurrentElement(type);
  };

  const updateElement = (id: string, content: string) => {
    setElements(elements.map(el => el.id === id ? { ...el, content } : el));
  };

  const deleteElement = (id: string) => {
    setElements(elements.filter(el => el.id !== id));
  };

  const changeElementType = (id: string, type: ElementType) => {
    setElements(elements.map(el => el.id === id ? { ...el, type } : el));
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Toggle shortcuts help
      if (e.key === '?') {
        setShowShortcuts(prev => !prev);
        return;
      }

      // Alt+H - Toggle Hide UI
      if (e.altKey && e.key === 'h') {
        e.preventDefault();
        setHideUI(prev => !prev);
        return;
      }

      // Element shortcuts (Alt+Key)
      if (e.altKey && docType === 'script') {
        switch (e.key.toLowerCase()) {
          case 's':
            e.preventDefault();
            addElement('scene-heading');
            break;
          case 'a':
            e.preventDefault();
            addElement('action');
            break;
          case 'c':
            e.preventDefault();
            addElement('character');
            break;
          case 'd':
            e.preventDefault();
            addElement('dialogue');
            break;
          case 't':
            e.preventDefault();
            addElement('transition');
            break;
          case 'q':
            e.preventDefault();
            addElement('quote', '│\n│ "Your quote here"\n│   - Author');
            break;
          case 'e':
            e.preventDefault();
            addElement('description');
            break;
        }
      }

      // Ctrl/Cmd+S - Save
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        saveScript();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [addElement, docType, saveScript]);

  // Handle element key events
  const handleElementKeyDown = (e: React.KeyboardEvent, elementId: string, index: number) => {
    // Enter - create new element
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const element = elements[index];
      if (element.content.trim()) {
        addElement(element.type);
      }
    }

    // Backspace on empty element - delete it
    if (e.key === 'Backspace') {
      const element = elements[index];
      if (!element.content.trim() && elements.length > 1) {
        e.preventDefault();
        deleteElement(elementId);
      }
    }
  };

  const handleLanguageChange = (lang: Language, mode: InputMode) => {
    setLanguage(lang);
    setInputMode(mode);
  };

  const handleFormatText = (command: 'bold' | 'italic' | 'underline') => {
    document.execCommand(command, false);
  };

  const handleFontChange = (newFont: string) => {
    setFont(newFont);
  };

  const wordCount = countWords(elements);
  const pageCount = estimatePages(elements);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-primary" />
          <span className="text-muted-foreground">Loading editor...</span>
        </div>
      </div>
    );
  }

  // Mobile view
  if (isMobile) {
    return (
      <TooltipProvider>
        <div className="min-h-screen bg-background flex flex-col">
          <MobileToolbar
            theme={theme}
            toggleTheme={toggleTheme}
            saving={saveStatus === 'saving'}
            onSave={saveScript}
            onAddElement={addElement}
            onOpenCopyright={() => setShowCopyrightModal(true)}
            copyrightStatus={copyrightStatus}
            copyrightLoading={copyrightLoading}
            font={font}
            onFontChange={handleFontChange}
            onFormatText={handleFormatText}
            currentElement={currentElement}
            isScript={docType === 'script'}
            title={title}
            onTitleChange={setTitle}
            showFormatToolbar={currentView !== 'title-page'}
            saveStatus={saveStatus}
            lastSaved={lastSaved}
            onOpenVersionHistory={() => setCurrentView('version-history')}
            onHideUI={() => setHideUI(true)}
            onShowKeyboardShortcuts={() => setShowShortcuts(true)}
            onShare={() => setShowShareDialog(true)}
            colorMode={colorMode}
            onColorModeChange={setColorMode}
            language={language}
            inputMode={inputMode}
            onLanguageChange={handleLanguageChange}
            onExportPDF={() => {
              const result = exportScriptAsPDF({
                scriptTitle: title,
                scriptContent: elements,
                titlePage: titlePage,
                includeTitlePage: titlePage?.includeTitlePage || false,
                docType: docType,
                font: font,
                fontSize: fontSize,
              });
              
              if (result.success) {
                toast({
                  title: 'PDF Exported',
                  description: `Successfully exported ${result.filename}`,
                });
              } else {
                toast({
                  title: 'Export Failed',
                  description: 'Failed to export PDF',
                  variant: 'destructive',
                });
              }
            }}
          />

          <MobileViewTabs
            activeView={currentView === 'title-page' ? 'title-page' : 'screenplay'}
            onViewChange={(view) => setCurrentView(view)}
            wordCount={wordCount}
            pageCount={pageCount}
            isScript={docType === 'script'}
          />

          <div className="flex-1 overflow-auto">
            {currentView === 'title-page' && docType === 'script' ? (
              <TitlePageEditor
                titlePage={titlePage}
                onChange={setTitlePage}
              />
            ) : docType === 'super_doc' ? (
              <RichTextSuperDocEditor
                content={elements[0]?.content || ''}
                font={font}
                fontSize={fontSize}
                onChange={(html) => {
                  if (elements.length === 0) {
                    addElement('action', html);
                  } else {
                    updateElement(elements[0].id, html);
                  }
                }}
                language={language}
                inputMode={inputMode}
                onFontChange={setFont}
                onFontSizeChange={setFontSize}
                onLanguageChange={setLanguage}
                onInputModeChange={setInputMode}
                toolbarOpen={false}
              />
            ) : (
              <MultiPagePaperEditor
                elements={elements}
                font={font}
                fontSize={fontSize}
                onAddElement={addElement}
                onUpdateElement={updateElement}
                onDeleteElement={deleteElement}
                onChangeElementType={changeElementType}
                onKeyDown={handleElementKeyDown}
                onElementFocus={(id, type) => {
                  setCurrentElement(type);
                  setFocusedElementId(id);
                }}
                language={language}
                inputMode={inputMode}
                colorMode={colorMode}
              />
            )}
          </div>

          <CopyrightModal
            isOpen={showCopyrightModal}
            onClose={() => setShowCopyrightModal(false)}
            scriptId={id || ''}
            scriptTitle={title}
            scriptContent={elements}
            titlePage={titlePage}
            onStatusChange={setCopyrightStatus}
          />

          <ShareDialog
            open={showShareDialog}
            onClose={() => setShowShareDialog(false)}
            scriptId={id || ''}
            scriptTitle={title}
            scriptData={{
              title,
              type: docType,
              content: elements,
              word_count: wordCount,
              page_count: pageCount,
              language,
              title_page: titlePage,
              metadata: {
                font,
                fontSize,
                colorMode,
                inputMode,
              },
            }}
          />

          <ShortcutsModal
            isOpen={showShortcuts}
            onClose={() => setShowShortcuts(false)}
          />
        </div>
      </TooltipProvider>
    );
  }

  // Desktop view
  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background flex flex-col">
        {/* Floating Left Panel - Only for Script */}
        {docType === 'script' && (
          <FloatingLeftCTA
            activeView={currentView}
            onViewChange={setCurrentView}
            hideUI={hideUI}
            isScript={docType === 'script'}
          />
        )}

        {/* Floating Header Elements in Hide UI Mode */}
        {hideUI && (
          <>
            {/* Top Row: Back + Document Name */}
            <div className="fixed top-5 left-5 z-[200] flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => navigate('/dashboard')}
                  className="h-10 px-3 bg-card/80 backdrop-blur-lg border border-border/50 shadow-lg hover:bg-card/90"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back
                </Button>
                
                <div className="px-4 py-2.5 bg-card/80 backdrop-blur-lg border border-border/50 rounded-lg shadow-lg flex items-center gap-2">
                  <span className="font-semibold text-sm">{title}</span>
                  <span className="ml-2 px-2 py-0.5 bg-muted/50 text-muted-foreground text-xs rounded border border-border/30">
                    {docType === 'script' ? 'Script' : 'Super Doc'}
                  </span>
                  {/* Toolbar Toggle Button - Only for SuperDoc in Hide UI mode */}
                  {docType === 'super_doc' && (
                    <Button
                      variant={superDocToolbarOpen ? "default" : "ghost"}
                      size="icon"
                      onClick={() => setSuperDocToolbarOpen(!superDocToolbarOpen)}
                      className="h-7 w-7 ml-1"
                      title={superDocToolbarOpen ? "Hide Toolbar" : "Show Toolbar"}
                    >
                      <Settings2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              </div>

              {/* Floating Toolbar - spans full width from Back button to end of title box */}
              {docType === 'super_doc' && superDocToolbarOpen && (
                <div className="px-4 py-3 bg-card/80 backdrop-blur-lg border border-border/50 rounded-lg shadow-lg">
                  <div className="flex flex-col gap-2">
                    {/* First Row: Font Controls + Text Formatting */}
                    <div className="flex items-center gap-2">
                      <Select value={font} onValueChange={setFont}>
                        <SelectTrigger className="h-8 w-36 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {FONT_OPTIONS.map(f => (
                            <SelectItem key={f.value} value={f.value} style={{ fontFamily: f.value }}>
                              {f.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <Select value={fontSize.toString()} onValueChange={(v) => setFontSize(Number(v))}>
                        <SelectTrigger className="h-8 w-16 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {[10, 11, 12, 13, 14, 16, 18, 20, 24].map(size => (
                            <SelectItem key={size} value={size.toString()}>{size}pt</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <Separator orientation="vertical" className="h-6" />

                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => document.execCommand('bold')}
                          className="h-8 w-8"
                          title="Bold"
                        >
                          <Bold className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => document.execCommand('italic')}
                          className="h-8 w-8"
                          title="Italic"
                        >
                          <Italic className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => document.execCommand('underline')}
                          className="h-8 w-8"
                          title="Underline"
                        >
                          <Underline className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Second Row: Undo/Redo */}
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => document.execCommand('undo')}
                        className="h-8 w-8"
                        title="Undo"
                      >
                        <Undo className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => document.execCommand('redo')}
                        className="h-8 w-8"
                        title="Redo"
                      >
                        <Redo className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Top Right: Show UI Button */}
            <div className="fixed top-5 right-5 z-[200]">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setHideUI(false)}
                className="h-10 px-4 bg-card/80 backdrop-blur-lg border border-border/50 shadow-lg hover:bg-card/90"
              >
                <Eye className="w-4 h-4 mr-2" />
                Show UI
              </Button>
            </div>
          </>
        )}

        {/* Sticky Header and Toolbar Container */}
        {!hideUI && (
          <div className="sticky top-0 z-50 bg-background">
            {/* Minimal Header Bar */}
            <header className="h-14 bg-card border-b border-border flex items-center justify-between px-4">
              {/* Left Side: Back + Document Name + Badge */}
              <div className="flex items-center gap-3">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => navigate('/dashboard')}
                  className="h-9 w-9"
                >
                  <ArrowLeft className="w-4 h-4" />
                </Button>
                
                <AutoSizeInput
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="border-0 bg-transparent font-semibold text-base h-8 px-2 focus-visible:ring-1 focus-visible:ring-primary/30"
                  minWidth={100}
                  maxWidth={400}
                />
                <span className="px-2 py-1 bg-muted text-muted-foreground text-xs rounded border border-border">
                  {docType === 'script' ? 'Script' : 'Super Doc'}
                </span>
              </div>

              {/* Right Side: Auto Saved + Copyright + More + Save */}
              <div className="flex items-center gap-2">
                <SaveIndicator
                  status={saveStatus}
                  lastSaved={lastSaved}
                />

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowCopyrightModal(true)}
                  className="h-9 w-9"
                >
                  {copyrightStatus === 'protected' ? (
                    <ShieldCheck className="w-4 h-4 text-green-500" />
                  ) : (
                    <Shield className="w-4 h-4" />
                  )}
                </Button>

                {/* More Menu */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="h-8 px-3 gap-2"
                    >
                      <MoreVertical className="w-4 h-4" />
                      More
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48 dark:border-2">
                    <DropdownMenuItem onClick={() => setShowShortcuts(true)}>
                      <Keyboard className="w-4 h-4 mr-2" />
                      Keyboard Shortcuts
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setHideUI(true)}>
                      <EyeOff className="w-4 h-4 mr-2" />
                      Hide UI
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={toggleTheme}>
                      {theme === 'dark' ? (
                        <>
                          <Sun className="w-4 h-4 mr-2" />
                          Light Mode
                        </>
                      ) : (
                        <>
                          <Moon className="w-4 h-4 mr-2" />
                          Dark Mode
                        </>
                      )}
                    </DropdownMenuItem>
                    <DropdownMenuSub>
                      <DropdownMenuSubTrigger>
                        <Palette className="w-4 h-4 mr-2" />
                        Color Mode
                      </DropdownMenuSubTrigger>
                      <DropdownMenuSubContent>
                        <DropdownMenuItem onClick={() => setColorMode('colored')}>
                          <div className="flex items-center w-full">
                            <span>Colored</span>
                            {colorMode === 'colored' && <span className="ml-auto text-primary">✓</span>}
                          </div>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setColorMode('black-and-white')}>
                          <div className="flex items-center w-full">
                            <span>Black & White</span>
                            {colorMode === 'black-and-white' && <span className="ml-auto text-primary">✓</span>}
                          </div>
                        </DropdownMenuItem>
                      </DropdownMenuSubContent>
                    </DropdownMenuSub>
                    <DropdownMenuSeparator />
                    <div className="px-2 py-2">
                      <LanguageDropdown
                        language={language}
                        inputMode={inputMode}
                        onLanguageChange={handleLanguageChange}
                      />
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => setShowShareDialog(true)}>
                      <Share2 className="w-4 h-4 mr-2" />
                      Share
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => {
                      const result = exportScriptAsPDF({
                        scriptTitle: title,
                        scriptContent: elements,
                        titlePage: titlePage,
                        includeTitlePage: titlePage?.includeTitlePage || false,
                        docType: docType,
                        font: font,
                        fontSize: fontSize,
                      });
                      
                      if (result.success) {
                        toast({
                          title: 'PDF Exported',
                          description: `Successfully exported ${result.filename}`,
                        });
                      } else {
                        toast({
                          title: 'Export Failed',
                          description: 'Failed to export PDF',
                          variant: 'destructive',
                        });
                      }
                    }}>
                      <FileDown className="w-4 h-4 mr-2" />
                      Export PDF
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </header>

            {/* Toolbar - only shown for script mode */}
            {!hideUI && currentView === 'screenplay' && docType === 'script' && (
              <div className="h-12 bg-card border-b border-border/50 flex items-center justify-between px-4">
                {/* Left: Font & Formatting */}
                <div className="flex items-center gap-2">
                  <Select value={font} onValueChange={handleFontChange}>
                    <SelectTrigger className="w-36 h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {FONT_OPTIONS.map(f => (
                        <SelectItem key={f.value} value={f.value} style={{ fontFamily: f.value }}>
                          {f.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select value={fontSize.toString()} onValueChange={(v) => setFontSize(Number(v))}>
                    <SelectTrigger className="w-16 h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[10, 11, 12, 13, 14, 16, 18].map(size => (
                        <SelectItem key={size} value={size.toString()}>{size}pt</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <div className="flex items-center gap-1 ml-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleFormatText('bold')}
                      className="h-8 w-8"
                    >
                      <Bold className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleFormatText('italic')}
                      className="h-8 w-8"
                    >
                      <Italic className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleFormatText('underline')}
                      className="h-8 w-8"
                    >
                      <Underline className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Center: Element Types */}
                <div className="flex items-center gap-1 px-[-11px] py-[0px]" style={{ marginLeft: '-225px' }}>
                  {(['scene-heading', 'action', 'character', 'dialogue', 'transition', 'quote', 'description'] as ElementType[]).map(type => (
                    <Button
                      key={type}
                      variant="ghost"
                      size="sm"
                      onClick={() => type === 'quote' 
                        ? addElement(type, '│\n│ "Your quote here"\n│   - Author')
                        : addElement(type)
                      }
                      className={cn(
                        "h-8 px-3 text-xs",
                        currentElement === type && "bg-muted"
                      )}
                    >
                      {type === 'scene-heading' ? 'Scene' : type.charAt(0).toUpperCase() + type.slice(1)}
                    </Button>
                  ))}
                </div>

                {/* Right: Undo/Redo + Language */}
                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => document.execCommand('undo')}
                    className="h-8 w-8"
                  >
                    <Undo className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => document.execCommand('redo')}
                    className="h-8 w-8"
                  >
                    <Redo className="w-4 h-4" />
                  </Button>
                  
                  {/* Language Dropdown */}
                  <div className="ml-2">
                    <LanguageDropdown
                      language={language}
                      inputMode={inputMode}
                      onLanguageChange={handleLanguageChange}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Toolbar for SuperDoc - full width horizontal */}
            {docType === 'super_doc' && (
              <div className="h-12 bg-card border-b border-border/50 flex items-center justify-between px-4">
                {/* Left: Font & Formatting */}
                <div className="flex items-center gap-1">
                  <div className="flex items-center gap-1">
                    <Select value={font} onValueChange={setFont}>
                      <SelectTrigger className="w-36 h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {FONT_OPTIONS.map(f => (
                          <SelectItem key={f.value} value={f.value} style={{ fontFamily: f.value }}>
                            {f.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Select value={fontSize.toString()} onValueChange={(v) => setFontSize(Number(v))}>
                      <SelectTrigger className="w-16 h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[10, 11, 12, 13, 14, 16, 18, 20, 24].map(size => (
                          <SelectItem key={size} value={size.toString()}>{size}pt</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <Separator orientation="vertical" className="h-6 mx-1" />

                  <div className="flex items-center gap-0.5">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => document.execCommand('bold')}
                      className="h-8 w-8"
                      title="Bold"
                    >
                      <Bold className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => document.execCommand('italic')}
                      className="h-8 w-8"
                      title="Italic"
                    >
                      <Italic className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => document.execCommand('underline')}
                      className="h-8 w-8"
                      title="Underline"
                    >
                      <Underline className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => document.execCommand('strikeThrough')}
                      className="h-8 w-8"
                      title="Strikethrough"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12.5 4c-1.5 0-2.8.4-3.8 1.2-1 .8-1.7 2-1.7 3.3h2c0-.8.4-1.5 1-2 .6-.4 1.4-.7 2.5-.7 1 0 1.8.2 2.4.7.6.4.9 1 .9 1.8 0 .5-.2.9-.5 1.2-.3.4-.9.7-1.7 1l-.5.2v.1h8v1.5H3v-1.5h6.1c.7-.3 1.3-.6 1.8-1 .5-.4.9-.8 1.2-1.3.3-.5.4-1 .4-1.7 0-1.3-.5-2.3-1.5-3.1-1-.7-2.3-1.1-3.9-1.1zm-1 12.5c0 .6.3 1.1.8 1.5.5.4 1.3.6 2.2.6 1 0 1.9-.2 2.5-.7.6-.4 1-.9 1-1.6h2c0 1.3-.6 2.3-1.6 3.1-1 .7-2.3 1.1-3.9 1.1-1.6 0-2.9-.4-3.8-1.1-.9-.7-1.4-1.7-1.4-2.9h2.2z"/>
                      </svg>
                    </Button>
                  </div>

                  <Separator orientation="vertical" className="h-6 mx-1" />

                  <div className="flex items-center gap-0.5">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => document.execCommand('justifyLeft')}
                      className="h-8 w-8"
                      title="Align Left"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6h18M3 12h12M3 18h18" />
                      </svg>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => document.execCommand('justifyCenter')}
                      className="h-8 w-8"
                      title="Align Center"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6h18M9 12h6M3 18h18" />
                      </svg>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => document.execCommand('justifyRight')}
                      className="h-8 w-8"
                      title="Align Right"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6h18M9 12h12M3 18h18" />
                      </svg>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => document.execCommand('justifyFull')}
                      className="h-8 w-8"
                      title="Justify"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 6h18M3 12h18M3 18h18" />
                      </svg>
                    </Button>
                  </div>

                  <Separator orientation="vertical" className="h-6 mx-1" />

                  <div className="flex items-center gap-0.5">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => document.execCommand('insertUnorderedList')}
                      className="h-8 w-8"
                      title="Bullet List"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <circle cx="5" cy="8" r="1.5" fill="currentColor" />
                        <circle cx="5" cy="16" r="1.5" fill="currentColor" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 8h12M9 16h12" />
                      </svg>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => document.execCommand('insertOrderedList')}
                      className="h-8 w-8"
                      title="Numbered List"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h2M4 12h2M4 18h2M9 6h12M9 12h12M9 18h12" />
                      </svg>
                    </Button>
                  </div>

                  <Separator orientation="vertical" className="h-6 mx-1" />

                  <div className="flex items-center gap-0.5">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        const checklistItem = document.createElement('div');
                        checklistItem.style.display = 'flex';
                        checklistItem.style.alignItems = 'center';
                        checklistItem.style.gap = '8px';
                        checklistItem.style.marginBottom = '8px';
                        
                        const checkbox = document.createElement('input');
                        checkbox.type = 'checkbox';
                        checkbox.style.cursor = 'pointer';
                        checkbox.style.minWidth = '16px';
                        checkbox.style.minHeight = '16px';
                        
                        const textSpan = document.createElement('span');
                        textSpan.contentEditable = 'true';
                        textSpan.textContent = 'Checklist item';
                        textSpan.style.outline = 'none';
                        
                        checkbox.addEventListener('change', (e) => {
                          if ((e.target as HTMLInputElement).checked) {
                            textSpan.style.textDecoration = 'line-through';
                            textSpan.style.opacity = '0.6';
                          } else {
                            textSpan.style.textDecoration = 'none';
                            textSpan.style.opacity = '1';
                          }
                        });
                        
                        checklistItem.appendChild(checkbox);
                        checklistItem.appendChild(textSpan);
                        
                        const selection = window.getSelection();
                        if (selection && selection.rangeCount > 0) {
                          const range = selection.getRangeAt(0);
                          range.insertNode(checklistItem);
                          range.collapse(false);
                        }
                      }}
                      className="h-8 w-8"
                      title="Insert Checklist"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth={2} />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4" />
                      </svg>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        const input = document.createElement('input');
                        input.type = 'file';
                        input.accept = 'image/*';
                        input.onchange = (e) => {
                          const file = (e.target as HTMLInputElement).files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (event) => {
                              const dataUrl = event.target?.result as string;
                              if (dataUrl) {
                                document.execCommand('insertImage', false, dataUrl);
                              }
                            };
                            reader.readAsDataURL(file);
                          }
                        };
                        input.click();
                      }}
                      className="h-8 w-8"
                      title="Insert Image"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </Button>
                  </div>

                  <Separator orientation="vertical" className="h-6 mx-1" />

                  {/* Text Color Picker */}
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        title="Text Color"
                      >
                        <div className="w-5 h-5 rounded-full border-2 border-current flex items-center justify-center" style={{ backgroundColor: textColor }}>
                          <div className="w-2 h-2 rounded-full bg-white" style={{ backgroundColor: textColor }} />
                        </div>
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-64 p-3" align="start">
                      <div className="space-y-3">
                        <div className="text-sm font-medium">Text Color</div>
                        {/* Color Palette Grid */}
                        <div className="grid grid-cols-8 gap-1.5">
                          {COLOR_PALETTE.map((color) => (
                            <button
                              key={color}
                              className="w-6 h-6 rounded border border-border hover:scale-110 transition-transform"
                              style={{ backgroundColor: color }}
                              onClick={() => {
                                setTextColor(color);
                                document.execCommand('foreColor', false, color);
                              }}
                              title={color}
                            />
                          ))}
                        </div>
                        {/* Custom Color Wheel */}
                        <div className="pt-2 border-t border-border">
                          <label className="text-xs text-muted-foreground mb-2 block">Custom Color</label>
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={textColor}
                              onChange={(e) => {
                                setTextColor(e.target.value);
                                document.execCommand('foreColor', false, e.target.value);
                              }}
                              className="w-full h-8 rounded border border-border cursor-pointer"
                            />
                            <input
                              type="text"
                              value={textColor}
                              onChange={(e) => {
                                setTextColor(e.target.value);
                                document.execCommand('foreColor', false, e.target.value);
                              }}
                              className="w-20 h-8 px-2 text-xs border border-border rounded"
                              placeholder="#000000"
                            />
                          </div>
                        </div>
                      </div>
                    </PopoverContent>
                  </Popover>

                  <Separator orientation="vertical" className="h-6 mx-1" />

                  {/* Line Spacing */}
                  <Select defaultValue="1.5" onValueChange={(value) => {
                    const selection = window.getSelection();
                    if (selection && selection.rangeCount > 0) {
                      const range = selection.getRangeAt(0);
                      const parentElement = range.commonAncestorContainer.parentElement;
                      if (parentElement) {
                        parentElement.style.lineHeight = value;
                      }
                    }
                  }}>
                    <SelectTrigger className="w-20 h-8 text-xs">
                      <SelectValue placeholder="1.5" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1.0">1.0</SelectItem>
                      <SelectItem value="1.15">1.15</SelectItem>
                      <SelectItem value="1.5">1.5</SelectItem>
                      <SelectItem value="2.0">2.0</SelectItem>
                      <SelectItem value="2.5">2.5</SelectItem>
                      <SelectItem value="3.0">3.0</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Right: Undo/Redo + Language */}
                <div className="flex items-center gap-0.5">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => document.execCommand('undo')}
                    className="h-8 w-8"
                    title="Undo"
                  >
                    <Undo className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => document.execCommand('redo')}
                    className="h-8 w-8"
                    title="Redo"
                  >
                    <Redo className="w-4 h-4" />
                  </Button>

                  <Separator orientation="vertical" className="h-6 mx-1" />
                  
                  {/* Language Dropdown */}
                  <LanguageDropdown
                    language={language}
                    inputMode={inputMode}
                    onLanguageChange={handleLanguageChange}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Main Content */}
        <div className="flex-1 overflow-hidden flex">
          {/* Editor Area */}
          <div className="flex-1 overflow-auto" ref={editorRef}>
            {currentView === 'title-page' ? (
              <TitlePageEditor
                titlePage={titlePage}
                onChange={setTitlePage}
              />
            ) : currentView === 'version-history' ? (
              <div className="p-8">
                <VersionHistoryTab scriptId={id || ''} />
              </div>
            ) : currentView === 'more-options' ? (
              <MoreOptionsPanel
                onOpenVersionHistory={() => setCurrentView('version-history')}
              />
            ) : docType === 'super_doc' ? (
              <RichTextSuperDocEditor
                content={elements[0]?.content || ''}
                font={font}
                fontSize={fontSize}
                onChange={(html) => {
                  if (elements.length === 0) {
                    addElement('action', html);
                  } else {
                    updateElement(elements[0].id, html);
                  }
                }}
                language={language}
                inputMode={inputMode}
                onFontChange={setFont}
                onFontSizeChange={setFontSize}
                onLanguageChange={setLanguage}
                onInputModeChange={setInputMode}
                toolbarOpen={false}
              />
            ) : (
              <MultiPagePaperEditor
                elements={elements}
                font={font}
                fontSize={fontSize}
                onAddElement={addElement}
                onUpdateElement={updateElement}
                onDeleteElement={deleteElement}
                onChangeElementType={changeElementType}
                onKeyDown={handleElementKeyDown}
                onElementFocus={(id, type) => {
                  setCurrentElement(type);
                  setFocusedElementId(id);
                }}
                language={language}
                inputMode={inputMode}
                colorMode={colorMode}
              />
            )}
          </div>
        </div>

        {/* Word/Page Counter */}
        <WordPageCounter
          wordCount={wordCount}
          pageCount={pageCount}
          hideUI={hideUI}
        />

        {/* Modals */}
        <CopyrightModal
          isOpen={showCopyrightModal}
          onClose={() => setShowCopyrightModal(false)}
          scriptId={id || ''}
          scriptTitle={title}
          scriptContent={elements}
          titlePage={titlePage}
          onStatusChange={setCopyrightStatus}
        />

        <ShareDialog
          open={showShareDialog}
          onClose={() => setShowShareDialog(false)}
          scriptId={id || ''}
          scriptTitle={title}
          scriptData={{
            title,
            type: docType,
            content: elements,
            word_count: wordCount,
            page_count: pageCount,
            language,
            title_page: titlePage,
            metadata: {
              font,
              fontSize,
              colorMode,
              inputMode,
            },
          }}
        />

        <ShortcutsModal
          isOpen={showShortcuts}
          onClose={() => setShowShortcuts(false)}
        />
      </div>
    </TooltipProvider>
  );
}