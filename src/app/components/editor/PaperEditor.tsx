import { useRef, useEffect, useState, useCallback } from 'react';
import { ScriptElement, ElementType, ELEMENT_TYPE_LABELS } from '@/types/screenplay';
import { cn } from '@/lib/utils';
import { Language as AppLanguage, InputMode } from '@/app/components/editor/LanguageDropdown';
import { getTransliterateSuggestions, Language as TransliterateLanguage } from 'react-transliterate';
import DOMPurify from 'dompurify';
import 'react-transliterate/dist/index.css';

// Sanitize content to prevent XSS - only allow safe formatting tags
const sanitizeContent = (content: string): string => {
  return DOMPurify.sanitize(content, {
    ALLOWED_TAGS: ['b', 'i', 'u', 'strong', 'em', 'br', 'span'],
    ALLOWED_ATTR: ['style'],
    ALLOW_DATA_ATTR: false,
  }) as string;
};

const ELEMENT_TYPE_OPTIONS: { type: ElementType; label: string }[] = [
  { type: 'scene-heading', label: 'Scene' },
  { type: 'action', label: 'Action' },
  { type: 'character', label: 'Character' },
  { type: 'dialogue', label: 'Dialogue' },
  { type: 'transition', label: 'Transition' },
  { type: 'quote', label: 'Quote' },
  { type: 'description', label: 'Description' },
];

interface PaperEditorProps {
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
}

// Language code mapping for react-transliterate
const TRANSLITERATE_LANG_MAP: Record<AppLanguage, TransliterateLanguage | null> = {
  en: null,
  ta: 'ta',
  te: 'te',
  hi: 'hi',
};

export function PaperEditor({
  elements,
  font,
  fontSize,
  onAddElement,
  onUpdateElement,
  onChangeElementType,
  onKeyDown,
  onElementFocus,
  language = 'en',
  inputMode = 'native',
  readOnly = false,
}: PaperEditorProps) {
  const [activeElementId, setActiveElementId] = useState<string | null>(null);

  const handleElementFocus = (elementId: string, type: ElementType) => {
    setActiveElementId(elementId);
    onElementFocus?.(elementId, type);
  };

  const handleElementBlur = () => {
    setActiveElementId(null);
  };

  const handleTypeChange = (elementId: string, newType: ElementType) => {
    onChangeElementType?.(elementId, newType);
    // Update the toolbar as well
    onElementFocus?.(elementId, newType);
  };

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

  return (
    <div className="flex-1 overflow-auto overflow-x-hidden">
      {/* Editor Background - matches Lovable */}
      <div className="relative min-h-full p-4 sm:p-8" style={{ backgroundColor: 'hsl(var(--editor-bg))' }}>
        {/* Paper Texture Overlay */}
        <div 
          className="absolute inset-0 opacity-[0.02] dark:opacity-[0.01] pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          }}
        />

        {/* A4 Paper - max-width 850px, pure white/dark grey */}
        <div 
          className="relative mx-auto rounded-sm overflow-hidden border border-border/10 shadow-[0_8px_32px_rgba(0,0,0,0.1)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.3)]"
          style={{ 
            maxWidth: '850px', 
            minHeight: '800px',
            backgroundColor: 'hsl(var(--paper-bg))',
          }}
        >
          {/* Folded Corner Effect */}
          <div className="absolute top-0 right-0 w-12 h-12 overflow-hidden pointer-events-none">
            <div 
              className="absolute -top-6 -right-6 w-12 h-12 rotate-45 shadow-sm" 
              style={{
                background: 'linear-gradient(to bottom right, hsl(var(--muted)), hsl(var(--muted-foreground) / 0.2))'
              }}
            />
          </div>

          {/* Left Margin Line */}
          <div className="absolute left-12 sm:left-16 top-0 bottom-0 w-px bg-muted-foreground/10" />

          {/* Editor Content Area */}
          <div 
            className="relative px-6 sm:px-16 py-12 sm:py-16"
            style={{ 
              fontFamily: font, 
              fontSize: `${fontSize}pt`,
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              overflowX: 'hidden',
            }}
          >
            {elements.length === 0 ? (
              !readOnly && (
                <div 
                  className="text-center py-24 text-muted-foreground cursor-pointer transition-colors hover:text-foreground/70"
                  onClick={() => onAddElement('scene-heading')}
                >
                  <p className="font-mono text-lg">Click to start writing...</p>
                  <p className="text-sm mt-2 opacity-60">or press any key</p>
                </div>
              )
            ) : (
              <>
                {elements.map((element, index) => (
                  <ElementWithTypeSelector
                    key={element.id}
                    element={element}
                    index={index}
                    isLast={index === elements.length - 1}
                    isActive={activeElementId === element.id && !readOnly}
                    className={getElementClass(element.type)}
                    onUpdate={onUpdateElement}
                    onKeyDown={onKeyDown}
                    onFocus={() => !readOnly && handleElementFocus(element.id, element.type)}
                    onBlur={handleElementBlur}
                    onTypeChange={handleTypeChange}
                    readOnly={readOnly}
                    language={language}
                    inputMode={inputMode}
                  />
                ))}

                {/* Add Element Buttons - Hidden in readOnly mode */}
                {!readOnly && (
                  <div className="flex mt-10 pt-6 border-t border-dashed border-border/50 flex-wrap gap-2">
                    {(['scene-heading', 'action', 'character', 'dialogue', 'transition', 'quote', 'description'] as ElementType[]).map(type => (
                      <button
                        key={type}
                        onClick={() => type === 'quote' 
                          ? onAddElement(type, '│\n│ "Your quote here"\n│   - Author')
                          : onAddElement(type)
                        }
                        className={cn(
                          "px-3 py-1.5 text-xs rounded-md transition-all",
                          "bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground",
                          "border border-transparent hover:border-border/50"
                        )}
                      >
                        + {type === 'scene-heading' ? 'Scene' : ELEMENT_TYPE_LABELS[type]}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Paper Shadow */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[200mm] max-w-full h-8 bg-foreground/5 dark:bg-black/10 blur-xl rounded-full pointer-events-none" />
      </div>
    </div>
  );
}

interface ElementWithTypeSelectorProps {
  element: ScriptElement;
  index: number;
  isLast: boolean;
  isActive: boolean;
  className: string;
  onUpdate: (id: string, content: string) => void;
  onKeyDown: (e: React.KeyboardEvent, elementId: string, index: number) => void;
  onFocus: () => void;
  onBlur: () => void;
  onTypeChange: (id: string, type: ElementType) => void;
  readOnly?: boolean;
  language?: AppLanguage;
  inputMode?: InputMode;
}

function ElementWithTypeSelector({
  element,
  index,
  isLast,
  isActive,
  className,
  onUpdate,
  onKeyDown,
  onFocus,
  onBlur,
  onTypeChange,
  readOnly = false,
  language = 'en',
  inputMode = 'native',
}: ElementWithTypeSelectorProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  const getTypeLabel = (type: ElementType) => {
    return ELEMENT_TYPE_OPTIONS.find(opt => opt.type === type)?.label || 'Action';
  };

  return (
    <div
      ref={containerRef}
      className="relative group"
      onFocusCapture={onFocus}
      onBlurCapture={(e) => {
        const next = e.relatedTarget as Node | null;
        // Keep active if focus moved to a child (e.g. the <select>) so it doesn't disappear mid-click.
        if (next && containerRef.current?.contains(next)) return;
        onBlur();
      }}
    >
      {/* Type Selector - hidden in readOnly mode */}
      {!readOnly && (
        <div
          className={cn(
            "relative z-50 overflow-hidden transition-[max-height] duration-150",
            isActive ? "max-h-10" : "max-h-0 pointer-events-none"
          )}
        >
          <div className="pb-1">
            <select
              value={element.type}
              onChange={(e) => onTypeChange(element.id, e.target.value as ElementType)}
              className={cn(
                "h-7 px-2 text-xs font-medium rounded-md cursor-pointer",
                "bg-card border border-border shadow-lg",
                "text-foreground appearance-none",
                "focus:outline-none focus:ring-2 focus:ring-primary/30",
                "hover:bg-muted/50 transition-colors"
              )}
              style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'right 6px center',
                paddingRight: '24px',
              }}
              aria-label={`Change block type (${getTypeLabel(element.type)})`}
            >
              {ELEMENT_TYPE_OPTIONS.map(({ type, label }) => (
                <option key={type} value={type}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* The actual editable element */}
      <EditableElement
        element={element}
        index={index}
        isLast={isLast && !readOnly}
        isActive={isActive}
        className={className}
        onUpdate={onUpdate}
        onKeyDown={onKeyDown}
        onFocus={() => {
          // no-op here; focus is handled by the container so dropdown stays visible
        }}
        onBlur={() => {
          // no-op here; blur is handled by the container so interacting with the dropdown doesn't hide it
        }}
        readOnly={readOnly}
        language={language}
        inputMode={inputMode}
      />
    </div>
  );
}

interface EditableElementProps {
  element: ScriptElement;
  index: number;
  isLast: boolean;
  isActive: boolean;
  className: string;
  onUpdate: (id: string, content: string) => void;
  onKeyDown: (e: React.KeyboardEvent, elementId: string, index: number) => void;
  onFocus: () => void;
  onBlur: () => void;
  readOnly?: boolean;
  language?: AppLanguage;
  inputMode?: InputMode;
}

function EditableElement({
  element,
  index,
  isLast,
  isActive,
  className,
  onUpdate,
  onKeyDown,
  onFocus,
  onBlur,
  readOnly = false,
  language = 'en',
  inputMode = 'native',
}: EditableElementProps) {
  const editableRef = useRef<HTMLDivElement>(null);
  const lastContentRef = useRef<string>('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [currentWord, setCurrentWord] = useState('');
  const [suggestionPosition, setSuggestionPosition] = useState({ top: 0, left: 0 });
  const suggestionTimeoutRef = useRef<NodeJS.Timeout>();

  const shouldTransliterate = language !== 'en' && inputMode === 'transliterate';

  // Get the current word being typed
  const getCurrentWord = useCallback(() => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return '';
    
    const range = selection.getRangeAt(0);
    const textNode = range.startContainer;
    if (textNode.nodeType !== Node.TEXT_NODE) return '';
    
    const text = textNode.textContent || '';
    const cursorPos = range.startOffset;
    
    // Find word boundaries
    let start = cursorPos;
    let end = cursorPos;
    
    while (start > 0 && /\S/.test(text[start - 1])) start--;
    while (end < text.length && /\S/.test(text[end])) end++;
    
    return text.substring(start, cursorPos);
  }, []);

  // Fetch transliteration suggestions
  const fetchSuggestions = useCallback(async (word: string) => {
    if (!word || word.length < 1 || !shouldTransliterate) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    try {
      const results = await getTransliterateSuggestions(word, {
        numOptions: 5,
        showCurrentWordAsLastSuggestion: true,
        lang: TRANSLITERATE_LANG_MAP[language] as TransliterateLanguage,
      });
      
      if (results && results.length > 0) {
        setSuggestions(results);
        setShowSuggestions(true);
        
        // Position suggestions near cursor
        const selection = window.getSelection();
        if (selection && selection.rangeCount > 0) {
          const range = selection.getRangeAt(0);
          const rect = range.getBoundingClientRect();
          const editorRect = editableRef.current?.getBoundingClientRect();
          if (editorRect) {
            setSuggestionPosition({
              top: rect.bottom - editorRect.top + 4,
              left: rect.left - editorRect.left,
            });
          }
        }
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    } catch (error) {
      console.error('Transliteration error:', error);
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [language, shouldTransliterate]);

  // Replace current word with selected suggestion
  const applySuggestion = useCallback((suggestion: string) => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0 || !editableRef.current) return;
    
    const range = selection.getRangeAt(0);
    const textNode = range.startContainer;
    if (textNode.nodeType !== Node.TEXT_NODE) return;
    
    const text = textNode.textContent || '';
    const cursorPos = range.startOffset;
    
    // Find word start
    let start = cursorPos;
    while (start > 0 && /\S/.test(text[start - 1])) start--;
    
    // Replace the word
    const newText = text.substring(0, start) + suggestion + text.substring(cursorPos);
    textNode.textContent = newText;
    
    // Move cursor after the inserted text
    const newCursorPos = start + suggestion.length;
    range.setStart(textNode, newCursorPos);
    range.setEnd(textNode, newCursorPos);
    selection.removeAllRanges();
    selection.addRange(range);
    
    // Update content
    if (editableRef.current) {
      const sanitizedContent = sanitizeContent(editableRef.current.innerHTML);
      lastContentRef.current = sanitizedContent;
      onUpdate(element.id, sanitizedContent);
    }
    
    setSuggestions([]);
    setShowSuggestions(false);
    setCurrentWord('');
  }, [element.id, onUpdate]);

  // Focus last element
  useEffect(() => {
    if (isLast && editableRef.current) {
      editableRef.current.focus();
      // Move cursor to end
      const range = document.createRange();
      const sel = window.getSelection();
      if (editableRef.current.childNodes.length > 0) {
        range.selectNodeContents(editableRef.current);
        range.collapse(false);
      }
      sel?.removeAllRanges();
      sel?.addRange(range);
    }
  }, [isLast]);

  // Sync content from parent when it changes externally.
  // IMPORTANT: avoid resetting the caret while typing (which makes text appear reversed like "try" -> "yrt").
  useEffect(() => {
    if (!editableRef.current) return;

    if (element.content !== lastContentRef.current) {
      // Sanitize content before rendering to prevent XSS
      const sanitized = sanitizeContent(element.content);
      editableRef.current.innerHTML = sanitized;
      lastContentRef.current = element.content;
    }
  }, [element.content]);

  const handleInput = useCallback(() => {
    if (!editableRef.current) return;

    // Sanitize content on input to prevent XSS
    const rawContent = editableRef.current.innerHTML;
    const sanitizedContent = sanitizeContent(rawContent);
    
    // Only update if sanitization changed the content (prevents infinite loops)
    if (rawContent !== sanitizedContent) {
      editableRef.current.innerHTML = sanitizedContent;
    }
    
    lastContentRef.current = sanitizedContent;
    onUpdate(element.id, sanitizedContent);
  }, [element.id, onUpdate]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    // Handle suggestion selection
    if (showSuggestions && suggestions.length > 0) {
      if (e.key === 'Tab' || e.key === 'Enter') {
        if (shouldTransliterate && suggestions[0]) {
          e.preventDefault();
          applySuggestion(suggestions[0]);
          return;
        }
      }
      if (e.key === 'Escape') {
        setSuggestions([]);
        setShowSuggestions(false);
        return;
      }
      // Number keys 1-5 to select suggestions
      const num = parseInt(e.key);
      if (num >= 1 && num <= suggestions.length) {
        e.preventDefault();
        applySuggestion(suggestions[num - 1]);
        return;
      }
    }

    // Handle formatting shortcuts
    if (e.ctrlKey || e.metaKey) {
      switch (e.key.toLowerCase()) {
        case 'b':
          e.preventDefault();
          document.execCommand('bold', false);
          handleInput();
          break;
        case 'i':
          e.preventDefault();
          document.execCommand('italic', false);
          handleInput();
          break;
        case 'u':
          e.preventDefault();
          document.execCommand('underline', false);
          handleInput();
          break;
      }
    }

    onKeyDown(e, element.id, index);
  }, [onKeyDown, element.id, index, handleInput, showSuggestions, suggestions, shouldTransliterate, applySuggestion]);

  // Handle input for transliteration
  const handleTransliterateInput = useCallback(() => {
    if (!shouldTransliterate) return;
    
    if (suggestionTimeoutRef.current) {
      clearTimeout(suggestionTimeoutRef.current);
    }
    
    const word = getCurrentWord();
    setCurrentWord(word);
    
    suggestionTimeoutRef.current = setTimeout(() => {
      fetchSuggestions(word);
    }, 100);
  }, [shouldTransliterate, getCurrentWord, fetchSuggestions]);

  // Combined input handler
  const handleCombinedInput = useCallback(() => {
    handleInput();
    handleTransliterateInput();
  }, [handleInput, handleTransliterateInput]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (suggestionTimeoutRef.current) {
        clearTimeout(suggestionTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div className="relative">
      <div
        ref={editableRef}
        contentEditable={!readOnly}
        dir="ltr"
        suppressContentEditableWarning
        onInput={readOnly ? undefined : handleCombinedInput}
        onKeyDown={readOnly ? undefined : handleKeyDown}
        onFocus={readOnly ? undefined : onFocus}
        onBlur={readOnly ? undefined : () => {
          onBlur();
          // Delay hiding suggestions to allow click
          setTimeout(() => {
            setShowSuggestions(false);
          }, 200);
        }}
        data-placeholder={readOnly ? undefined : `${ELEMENT_TYPE_LABELS[element.type]}...`}
        className={cn(
          "w-full bg-transparent border-0 resize-none outline-none",
          "py-1 leading-[1.6] tracking-[0.02em]",
          "text-foreground min-h-[1.6em] whitespace-pre-wrap",
          isActive && !readOnly && "line-highlight",
          readOnly && "cursor-default select-text",
          className
        )}
      />
      
      {/* Transliteration Suggestions Dropdown */}
      {showSuggestions && suggestions.length > 0 && (
        <div 
          className="absolute z-50 bg-popover border border-border rounded-md shadow-lg py-1 min-w-[150px]"
          style={{ top: suggestionPosition.top, left: suggestionPosition.left }}
        >
          {suggestions.map((suggestion, idx) => (
            <button
              key={idx}
              type="button"
              className="w-full px-3 py-1.5 text-left text-sm hover:bg-muted flex items-center justify-between"
              onMouseDown={(e) => {
                e.preventDefault();
                applySuggestion(suggestion);
              }}
            >
              <span>{suggestion}</span>
              <span className="text-xs text-muted-foreground ml-2">{idx + 1}</span>
            </button>
          ))}
          <div className="px-3 py-1 text-xs text-muted-foreground border-t border-border mt-1">
            Tab/Enter to select • 1-5 for options
          </div>
        </div>
      )}
    </div>
  );
}