import { useRef, useEffect, useState, useCallback } from 'react';
import { ScriptElement, ElementType } from '@/types/screenplay';
import { cn } from '@/lib/utils';
import { Language as AppLanguage, InputMode } from '@/app/components/editor/LanguageDropdown';
import { getTransliterateSuggestions, Language as TransliterateLanguage } from 'react-transliterate';
import 'react-transliterate/dist/index.css';
import DOMPurify from 'dompurify';
import { ChevronDown } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/app/components/ui/dropdown-menu';

// Sanitize content to prevent XSS
const sanitizeContent = (content: string): string => {
  return DOMPurify.sanitize(content, {
    ALLOWED_TAGS: ['b', 'i', 'u', 'strong', 'em', 'br', 'span'],
    ALLOWED_ATTR: ['style'],
    ALLOW_DATA_ATTR: false,
  }) as string;
};

// Language mapping for transliteration
const TRANSLITERATE_LANG_MAP: Record<AppLanguage, TransliterateLanguage | null> = {
  en: null,
  ta: 'ta',
  te: 'te',
  hi: 'hi',
  kn: 'kn',
  ml: 'ml',
  bn: 'bn',
  gu: 'gu',
  mr: 'mr',
  pa: 'pa',
  sa: 'sa',
};

// Content column dimensions
const CONTENT_WIDTH_PX = 720;
const EDITOR_PADDING_VERTICAL_PX = 64;
const BLOCK_SPACING_PX = 12;

interface MultiPagePaperEditorProps {
  elements: ScriptElement[];
  font: string;
  fontSize: number;
  onAddElement: (type: ElementType, content?: string) => void;
  onUpdateElement: (id: string, content: string) => void;
  onDeleteElement: (id: string) => void;
  onChangeElementType?: (id: string, type: ElementType) => void;
  onKeyDown: (e: React.KeyboardEvent, elementId: string, index: number) => void;
  onElementFocus?: (elementId: string, type: ElementType) => void;
  language?: AppLanguage;
  inputMode?: InputMode;
  readOnly?: boolean;
  colorMode?: 'colored' | 'black-and-white';
}

// Map element type to CSS class
const getElementClass = (type: ElementType): string => {
  switch (type) {
    case 'scene-heading': return 'screenplay-scene-heading';
    case 'character': return 'screenplay-character';
    case 'dialogue': return 'screenplay-dialogue';
    case 'parenthetical': return 'screenplay-parenthetical';
    case 'transition': return 'screenplay-transition';
    case 'quote': return 'screenplay-quote';
    case 'description': return 'screenplay-description';
    default: return 'screenplay-action';
  }
};

export function MultiPagePaperEditor({
  elements,
  font,
  fontSize,
  onAddElement,
  onUpdateElement,
  onDeleteElement,
  onChangeElementType,
  onKeyDown,
  onElementFocus,
  language = 'en',
  inputMode = 'native',
  readOnly = false,
  colorMode = 'colored',
}: MultiPagePaperEditorProps) {
  const [activeElementId, setActiveElementId] = useState<string | null>(null);

  const handleElementFocus = (elementId: string, type: ElementType) => {
    setActiveElementId(elementId);
    onElementFocus?.(elementId, type);
  };

  const handleElementBlur = () => {
    setActiveElementId(null);
  };

  return (
    <div 
      className="relative w-full h-full overflow-y-auto overflow-x-hidden bg-background"
    >
      {/* Single infinite paper column with shadow */}
      <div 
        className="relative mx-auto screenplay-editor shadow-paper my-12"
        style={{
          width: `${CONTENT_WIDTH_PX}px`,
          maxWidth: 'calc(100% - 48px)',
          paddingTop: `${EDITOR_PADDING_VERTICAL_PX}px`,
          paddingBottom: `${EDITOR_PADDING_VERTICAL_PX}px`,
          paddingLeft: '48px',
          paddingRight: '48px',
          fontFamily: font,
          fontSize: `${fontSize}pt`,
          minHeight: 'calc(100vh - 96px)',
          backgroundColor: 'hsl(var(--paper-bg))',
          color: 'hsl(var(--foreground))',
          borderRadius: '4px',
        }}
      >
        {/* Subtle paper texture */}
        <div 
          className="absolute inset-0 opacity-[0.02] pointer-events-none rounded"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          }}
        />

        <div className="relative z-10">
          {elements.length === 0 && !readOnly ? (
            <div 
              className="text-center py-32 cursor-pointer transition-colors text-muted-foreground hover:text-foreground/70"
              onClick={() => onAddElement('action')}
            >
              <p className="font-mono text-lg">Click to start writing...</p>
              <p className="text-sm mt-2 opacity-60">or press any key</p>
            </div>
          ) : (
            <>
              {elements.map((element, index) => (
                <ScreenplayBlock
                  key={element.id}
                  element={element}
                  elementIndex={index}
                  isLast={index === elements.length - 1}
                  isActive={activeElementId === element.id && !readOnly}
                  blockSpacing={BLOCK_SPACING_PX}
                  onUpdate={onUpdateElement}
                  onChangeElementType={onChangeElementType}
                  onKeyDown={onKeyDown}
                  onFocus={handleElementFocus}
                  onBlur={handleElementBlur}
                  language={language}
                  inputMode={inputMode}
                  readOnly={readOnly}
                  colorMode={colorMode}
                />
              ))}

                {/* Quick Add Buttons */}
                {!readOnly && elements.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-8 pt-4 border-t border-dashed border-border/30">
                  {(['scene-heading', 'action', 'character', 'dialogue', 'transition', 'quote', 'description'] as ElementType[]).map(type => (
                    <button
                      key={type}
                      onClick={() => type === 'quote' 
                        ? onAddElement(type, '│\n│ "Your quote here"\n│   - Author')
                        : onAddElement(type)
                      }
                      className="px-3 py-1.5 text-xs font-mono rounded-md transition-colors bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground border border-border/50"
                    >
                      + {type === 'scene-heading' ? 'Scene' : type.charAt(0).toUpperCase() + type.slice(1)}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// Individual screenplay block component
interface ScreenplayBlockProps {
  element: ScriptElement;
  elementIndex: number;
  isLast: boolean;
  isActive: boolean;
  blockSpacing: number;
  onUpdate: (id: string, content: string) => void;
  onChangeElementType?: (id: string, type: ElementType) => void;
  onKeyDown: (e: React.KeyboardEvent, elementId: string, index: number) => void;
  onFocus: (elementId: string, type: ElementType) => void;
  onBlur: () => void;
  language: AppLanguage;
  inputMode: InputMode;
  readOnly: boolean;
  colorMode: 'colored' | 'black-and-white';
}

function ScreenplayBlock({
  element,
  elementIndex,
  isLast,
  isActive,
  blockSpacing,
  onUpdate,
  onChangeElementType,
  onKeyDown,
  onFocus,
  onBlur,
  language,
  inputMode,
  readOnly,
  colorMode,
}: ScreenplayBlockProps) {
  const editableRef = useRef<HTMLDivElement>(null);
  const lastContentRef = useRef<string>('');
  const [currentWord, setCurrentWord] = useState('');
  const [transliterationSuggestions, setTransliterationSuggestions] = useState<string[]>([]);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(0);
  const [suggestionPosition, setSuggestionPosition] = useState<{ top: number; left: number } | null>(null);
  const [wordStartOffset, setWordStartOffset] = useState(0);
  const isComposingRef = useRef(false);
  const dropdownOpenRef = useRef(false);

  // Focus on last element
  useEffect(() => {
    if (isLast && editableRef.current && !readOnly) {
      editableRef.current.focus();
      const range = document.createRange();
      const sel = window.getSelection();
      if (editableRef.current.childNodes.length > 0) {
        range.selectNodeContents(editableRef.current);
        range.collapse(false);
      }
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
  }, [isLast, readOnly]);

  // Sync content from props
  useEffect(() => {
    if (!editableRef.current) return;
    if (element.content !== lastContentRef.current && !isComposingRef.current) {
      const sanitized = sanitizeContent(element.content);
      editableRef.current.innerHTML = sanitized;
      lastContentRef.current = element.content;
    }
  }, [element.content]);

  // Get current word being typed
  const getCurrentWord = useCallback((): { word: string; startOffset: number; endOffset: number } | null => {
    if (!editableRef.current) return null;

    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return null;

    const range = sel.getRangeAt(0);
    const textNode = range.startContainer;
    
    if (textNode.nodeType !== Node.TEXT_NODE) return null;

    const text = textNode.textContent || '';
    const cursorPos = range.startOffset;

    // Find word boundaries
    let start = cursorPos;
    let end = cursorPos;

    // Move start backwards to find word start
    while (start > 0 && /[a-zA-Z]/.test(text[start - 1])) {
      start--;
    }

    // Move end forwards to find word end
    while (end < text.length && /[a-zA-Z]/.test(text[end])) {
      end++;
    }

    const word = text.substring(start, end);
    return word ? { word, startOffset: start, endOffset: end } : null;
  }, []);

  // Transliterate current word - async version
  const transliterateWord = useCallback(async (word: string): Promise<string[] | null> => {
    if (inputMode !== 'transliterate' || language === 'en' || !word) return null;

    const transliterateLang = TRANSLITERATE_LANG_MAP[language];
    if (!transliterateLang) return null;

    try {
      const suggestions = await getTransliterateSuggestions(word, { lang: transliterateLang });
      return suggestions && suggestions.length > 0 ? suggestions : null;
    } catch (error) {
      console.error('Transliteration error:', error);
      return null;
    }
  }, [language, inputMode]);

  // Replace current word with transliterated version
  const replaceCurrentWord = useCallback((transliteratedWord: string) => {
    if (!editableRef.current) return;

    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;

    const range = sel.getRangeAt(0);
    const textNode = range.startContainer;

    if (textNode.nodeType !== Node.TEXT_NODE) return;

    const wordInfo = getCurrentWord();
    if (!wordInfo) return;

    const text = textNode.textContent || '';
    const newText = text.substring(0, wordInfo.startOffset) + transliteratedWord + text.substring(wordInfo.endOffset);

    textNode.textContent = newText;

    // Restore cursor position after transliterated word
    const newCursorPos = wordInfo.startOffset + transliteratedWord.length;
    const newRange = document.createRange();
    newRange.setStart(textNode, newCursorPos);
    newRange.collapse(true);
    sel.removeAllRanges();
    sel.addRange(newRange);

    // Update content
    if (editableRef.current) {
      const rawContent = editableRef.current.innerHTML;
      const sanitizedContent = sanitizeContent(rawContent);
      lastContentRef.current = sanitizedContent;
      onUpdate(element.id, sanitizedContent);
    }
  }, [getCurrentWord, element.id, onUpdate]);

  // Commit transliteration (on space, enter, punctuation)
  const commitTransliteration = useCallback(async (insertSpace = false) => {
    if (inputMode !== 'transliterate' || language === 'en') return;

    const wordInfo = getCurrentWord();
    if (!wordInfo || !wordInfo.word) return;

    isComposingRef.current = true;
    const transliterated = await transliterateWord(wordInfo.word);
    if (transliterated && transliterated.length > 0) {
      replaceCurrentWord(transliterated[selectedSuggestionIndex]);
      
      // Insert space after transliterated word if requested
      if (insertSpace) {
        setTimeout(() => {
          if (editableRef.current) {
            document.execCommand('insertText', false, ' ');
          }
        }, 10);
      }
    }
    setTimeout(() => {
      isComposingRef.current = false;
    }, 0);
  }, [language, inputMode, getCurrentWord, transliterateWord, replaceCurrentWord, selectedSuggestionIndex]);

  // Handle input
  const handleInput = useCallback(() => {
    if (!editableRef.current || readOnly) return;
    
    const rawContent = editableRef.current.innerHTML;
    const sanitizedContent = sanitizeContent(rawContent);
    
    if (rawContent !== sanitizedContent) {
      editableRef.current.innerHTML = sanitizedContent;
    }
    
    lastContentRef.current = sanitizedContent;
    onUpdate(element.id, sanitizedContent);

    // Track current word for live transliteration
    if (inputMode === 'transliterate' && language !== 'en') {
      const wordInfo = getCurrentWord();
      if (wordInfo && wordInfo.word) {
        setCurrentWord(wordInfo.word);
        setWordStartOffset(wordInfo.startOffset);
      } else {
        // Check if user just typed a space (mobile detection)
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0) {
          const range = sel.getRangeAt(0);
          const textNode = range.startContainer;
          if (textNode.nodeType === Node.TEXT_NODE) {
            const text = textNode.textContent || '';
            const cursorPos = range.startOffset;
            // If there's a space just before cursor and we had a current word
            if (cursorPos > 0 && text[cursorPos - 1] === ' ' && currentWord) {
              // Space was just typed on mobile - commit transliteration
              setTimeout(() => {
                // Remove the space temporarily
                if (textNode.textContent) {
                  textNode.textContent = text.substring(0, cursorPos - 1) + text.substring(cursorPos);
                  const newRange = document.createRange();
                  newRange.setStart(textNode, cursorPos - 1);
                  newRange.collapse(true);
                  sel.removeAllRanges();
                  sel.addRange(newRange);
                }
                // Commit with space
                commitTransliteration(true);
              }, 0);
            }
          }
        }
        setCurrentWord('');
        setTransliterationSuggestions([]);
      }
    } else {
      setCurrentWord('');
      setTransliterationSuggestions([]);
    }
  }, [element.id, onUpdate, readOnly, language, inputMode, getCurrentWord, currentWord, commitTransliteration]);

  // Update transliterated preview when current word changes
  useEffect(() => {
    if (!currentWord || inputMode !== 'transliterate' || language === 'en') {
      setTransliterationSuggestions([]);
      setSuggestionPosition(null);
      return;
    }

    const fetchTransliteration = async () => {
      const transliterated = await transliterateWord(currentWord);
      if (transliterated) {
        setTransliterationSuggestions(transliterated);
        setSelectedSuggestionIndex(0); // Reset selection to first item
        
        // Calculate position near the cursor
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0) {
          const range = sel.getRangeAt(0);
          const rect = range.getBoundingClientRect();
          setSuggestionPosition({
            top: rect.bottom + window.scrollY + 4,
            left: rect.left + window.scrollX,
          });
        }
      } else {
        setTransliterationSuggestions([]);
        setSuggestionPosition(null);
      }
    };

    fetchTransliteration();
  }, [currentWord, language, inputMode, transliterateWord]);

  // Handle key down
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    // Handle transliteration suggestion navigation
    if (transliterationSuggestions.length > 0 && inputMode === 'transliterate' && language !== 'en') {
      // Arrow up/down to navigate suggestions
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedSuggestionIndex((prev) => 
          prev > 0 ? prev - 1 : transliterationSuggestions.length - 1
        );
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedSuggestionIndex((prev) => 
          prev < transliterationSuggestions.length - 1 ? prev + 1 : 0
        );
        return;
      }

      // Tab or Enter to select current suggestion
      if (e.key === 'Tab' || (e.key === 'Enter' && !e.shiftKey)) {
        e.preventDefault();
        commitTransliteration();
        return;
      }
    }

    // Commit transliteration on space
    if (e.key === ' ' && inputMode === 'transliterate' && language !== 'en' && currentWord) {
      e.preventDefault();
      commitTransliteration(true);
      return;
    }

    // Commit transliteration on punctuation
    if (/^[.,!?;:'\")\\]}]$/.test(e.key) && inputMode === 'transliterate' && language !== 'en' && currentWord) {
      commitTransliteration();
    }

    // Cancel composition on arrow keys when no suggestions
    if (['ArrowLeft', 'ArrowRight'].includes(e.key) && transliterationSuggestions.length === 0) {
      setCurrentWord('');
      setSuggestionPosition(null);
    }

    // Inline formatting shortcuts
    if (e.ctrlKey || e.metaKey) {
      switch (e.key.toLowerCase()) {
        case 'b':
          e.preventDefault();
          document.execCommand('bold', false);
          handleInput();
          return;
        case 'i':
          e.preventDefault();
          document.execCommand('italic', false);
          handleInput();
          return;
        case 'u':
          e.preventDefault();
          document.execCommand('underline', false);
          handleInput();
          return;
      }
    }

    // Pass to parent (for new block creation, etc.)
    onKeyDown(e, element.id, elementIndex);
  }, [onKeyDown, element.id, elementIndex, handleInput, language, inputMode, commitTransliteration, transliterationSuggestions, currentWord]);

  // Handle paste - do NOT transliterate pasted content
  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text/plain');
    document.execCommand('insertText', false, text);
  }, []);

  const elementClass = getElementClass(element.type);

  // Get display name for element type
  const getElementDisplayName = (type: ElementType): string => {
    const names: Record<ElementType, string> = {
      'scene-heading': 'Scene',
      'action': 'Action',
      'character': 'Character',
      'dialogue': 'Dialogue',
      'parenthetical': 'Parenthetical',
      'transition': 'Transition',
      'quote': 'Quote',
      'description': 'Description',
    };
    return names[type] || type;
  };

  return (
    <div 
      className="relative group" 
      style={{ marginBottom: `${blockSpacing}px` }}
    >
      {/* Element Type Dropdown - Top-left of block */}
      {isActive && onChangeElementType && (
        <div className="absolute -top-10 left-0 z-50">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="flex items-center gap-2 px-3 py-1.5 text-sm rounded bg-primary/90 hover:bg-primary text-primary-foreground border border-primary-foreground/20 transition-colors min-w-[120px] justify-between shadow-lg"
                onClick={(e) => e.stopPropagation()}
              >
                <span className="font-medium">{getElementDisplayName(element.type)}</span>
                <ChevronDown className="w-4 h-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-48">
              <DropdownMenuItem
                onClick={() => {
                  onChangeElementType(element.id, 'scene-heading');
                }}
              >
                Scene
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  onChangeElementType(element.id, 'action');
                }}
              >
                Action
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  onChangeElementType(element.id, 'character');
                }}
              >
                Character
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  onChangeElementType(element.id, 'dialogue');
                }}
              >
                Dialogue
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  onChangeElementType(element.id, 'transition');
                }}
              >
                Transition
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  onChangeElementType(element.id, 'quote');
                }}
              >
                Quote
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  onChangeElementType(element.id, 'description');
                }}
              >
                Description
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}

      <div
        ref={editableRef}
        contentEditable={!readOnly}
        suppressContentEditableWarning
        data-element-id={element.id}
        onInput={readOnly ? undefined : handleInput}
        onKeyDown={readOnly ? undefined : handleKeyDown}
        onPaste={readOnly ? undefined : handlePaste}
        onFocus={readOnly ? undefined : () => onFocus(element.id, element.type)}
        onBlur={readOnly ? undefined : (e) => {
          // Check if focus is moving to the dropdown
          const relatedTarget = e.relatedTarget as HTMLElement;
          if (relatedTarget && relatedTarget.closest('[role="menu"]')) {
            // Focus is moving to dropdown, don't blur
            return;
          }
          // Delay blur to allow dropdown clicks
          setTimeout(() => {
            if (!dropdownOpenRef.current) {
              onBlur();
            }
          }, 200);
        }}
        data-placeholder={readOnly ? undefined : `Type ${element.type}...`}
        className={cn(
          elementClass,
          "bg-transparent border-0 resize-none outline-none min-h-[1.5em]",
          isActive && !readOnly && "line-highlight",
          readOnly && "cursor-default",
          colorMode === 'black-and-white' && 'screenplay-bw-mode',
        )}
        style={{
          wordWrap: 'break-word',
          overflowWrap: 'break-word',
          whiteSpace: 'pre-wrap',
        }}
      />
      
      {/* Transliteration suggestion dropdown */}
      {transliterationSuggestions.length > 0 && suggestionPosition && (
        <div
          className="fixed z-[9999] min-w-[200px] max-w-[300px] rounded-md border shadow-lg"
          style={{
            top: `${suggestionPosition.top}px`,
            left: `${suggestionPosition.left}px`,
            backgroundColor: 'hsl(var(--popover))',
            borderColor: 'hsl(var(--border))',
          }}
        >
          <div className="py-1">
            {transliterationSuggestions.slice(0, 6).map((suggestion, index) => (
              <div
                key={index}
                className={cn(
                  "px-3 py-1.5 cursor-pointer flex items-center justify-between gap-3 text-sm transition-colors",
                  index === selectedSuggestionIndex
                    ? "bg-accent text-accent-foreground"
                    : "hover:bg-accent/50"
                )}
                onClick={() => {
                  setSelectedSuggestionIndex(index);
                  commitTransliteration();
                }}
              >
                <span className="font-medium">{suggestion}</span>
                <span className="text-xs text-muted-foreground">{index + 1}</span>
              </div>
            ))}
          </div>
          <div className="border-t px-3 py-1.5 text-xs text-muted-foreground">
            Tab/Enter to select • ↑↓ for options
          </div>
        </div>
      )}
    </div>
  );
}