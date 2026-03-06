import { useState, useRef, useEffect, useCallback } from 'react';
import { Button } from '@/app/components/ui/button';
import { Separator } from '@/app/components/ui/separator';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  CheckSquare,
  Smile,
  ImageIcon,
  Undo,
  Redo,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Minus,
} from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/app/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/components/ui/select';
import { FontSelector } from './FontSelector';
import { FontSizeSelector } from './FontSizeSelector';
import { LanguageDropdown, Language, InputMode } from './LanguageDropdown';
import { cn } from '@/lib/utils';
import { getTransliterateSuggestions, Language as TransliterateLanguage } from 'react-transliterate';
import 'react-transliterate/dist/index.css';

interface RichTextSuperDocEditorProps {
  content: string;
  font: string;
  fontSize: number;
  language: Language;
  inputMode: InputMode;
  onChange: (content: string) => void;
  onFontChange: (font: string) => void;
  onFontSizeChange: (size: number) => void;
  onLanguageChange: (language: Language) => void;
  onInputModeChange: (mode: InputMode) => void;
  readOnly?: boolean;
  toolbarOpen?: boolean; // Whether to show the toolbar
}

// Common emoji list
const EMOJI_LIST = [
  '😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '🙃',
  '😉', '😊', '😇', '🥰', '😍', '🤩', '😘', '😗', '😚', '😙',
  '😋', '😛', '😜', '🤪', '😝', '🤑', '🤗', '🤭', '🤫', '🤔',
  '🤐', '🤨', '😐', '😑', '😶', '😏', '😒', '🙄', '😬', '🤥',
  '😌', '😔', '😪', '🤤', '😴', '😷', '🤒', '🤕', '🤢', '🤮',
  '🤧', '🥵', '🥶', '🥴', '😵', '🤯', '🤠', '🥳', '😎', '🤓',
  '👍', '👎', '👏', '🙌', '👋', '🤝', '💪', '🙏', '✨', '🎉',
  '🎊', '🎈', '🎁', '🏆', '🥇', '🥈', '🥉', '⭐', '🌟', '💫',
  '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔',
  '💯', '🔥', '⚡', '💥', '💢', '💨', '💦', '💤', '🕳️', '🚀',
];

// Language mapping for transliteration
const TRANSLITERATE_LANG_MAP: Record<Language, TransliterateLanguage | null> = {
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

export function RichTextSuperDocEditor({
  content,
  font,
  fontSize,
  language,
  inputMode,
  onChange,
  onFontChange,
  onFontSizeChange,
  onLanguageChange,
  onInputModeChange,
  readOnly = false,
  toolbarOpen = true, // Default to true to show toolbar
}: RichTextSuperDocEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const isComposingRef = useRef(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [imageOpen, setImageOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [lineSpacing, setLineSpacing] = useState('1.5');
  
  // Transliteration state
  const [currentWord, setCurrentWord] = useState('');
  const [transliterationSuggestions, setTransliterationSuggestions] = useState<string[]>([]);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(0);
  const [suggestionPosition, setSuggestionPosition] = useState<{ top: number; left: number } | null>(null);

  // Initialize content
  useEffect(() => {
    if (editorRef.current && !editorRef.current.innerHTML && content) {
      editorRef.current.innerHTML = content;
    }
  }, []);

  // Update line spacing
  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.style.lineHeight = lineSpacing;
    }
  }, [lineSpacing]);

  const handleInput = () => {
    if (editorRef.current && !readOnly) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const execCommand = (command: string, value?: string) => {
    if (readOnly) return;
    document.execCommand(command, false, value);
    editorRef.current?.focus();
    handleInput();
  };

  const insertEmoji = (emoji: string) => {
    execCommand('insertText', emoji);
    setEmojiOpen(false);
  };

  const insertImage = () => {
    if (imageUrl) {
      execCommand('insertImage', imageUrl);
      setImageUrl('');
      setImageOpen(false);
    }
  };

  // Get current word being typed
  const getCurrentWord = useCallback(() => {
    if (!editorRef.current) return null;

    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return null;

    const range = sel.getRangeAt(0);
    const textNode = range.startContainer;

    if (textNode.nodeType !== Node.TEXT_NODE) return null;

    const text = textNode.textContent || '';
    const cursorPos = range.startOffset;

    let start = cursorPos;
    while (start > 0 && /[a-zA-Z]/.test(text[start - 1])) {
      start--;
    }

    let end = cursorPos;
    while (end < text.length && /[a-zA-Z]/.test(text[end])) {
      end++;
    }

    const word = text.substring(start, end);
    return word ? { word, startOffset: start, endOffset: end } : null;
  }, []);

  // Transliterate current word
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
    if (!editorRef.current) return;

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

    const newCursorPos = wordInfo.startOffset + transliteratedWord.length;
    const newRange = document.createRange();
    newRange.setStart(textNode, newCursorPos);
    newRange.collapse(true);
    sel.removeAllRanges();
    sel.addRange(newRange);

    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  }, [getCurrentWord, onChange]);

  // Commit transliteration (on space, enter, punctuation)
  const commitTransliteration = useCallback(async (insertSpace = false) => {
    if (inputMode !== 'transliterate' || language === 'en') return;

    const wordInfo = getCurrentWord();
    if (!wordInfo || !wordInfo.word) return;

    isComposingRef.current = true;
    const transliterated = await transliterateWord(wordInfo.word);
    if (transliterated && transliterated.length > 0) {
      replaceCurrentWord(transliterated[selectedSuggestionIndex]);
      
      if (insertSpace) {
        setTimeout(() => {
          if (editorRef.current) {
            document.execCommand('insertText', false, ' ');
          }
        }, 10);
      }
    }
    setTimeout(() => {
      isComposingRef.current = false;
    }, 0);
  }, [language, inputMode, getCurrentWord, transliterateWord, replaceCurrentWord, selectedSuggestionIndex]);

  // Enhanced handleInput with transliteration support
  const handleInputWithTransliteration = useCallback(() => {
    if (!editorRef.current || readOnly) return;
    
    onChange(editorRef.current.innerHTML);

    // Track current word for live transliteration
    if (inputMode === 'transliterate' && language !== 'en') {
      const wordInfo = getCurrentWord();
      if (wordInfo && wordInfo.word) {
        setCurrentWord(wordInfo.word);
      } else {
        const sel = window.getSelection();
        if (sel && sel.rangeCount > 0) {
          const range = sel.getRangeAt(0);
          const textNode = range.startContainer;
          if (textNode.nodeType === Node.TEXT_NODE) {
            const text = textNode.textContent || '';
            const cursorPos = range.startOffset;
            if (cursorPos > 0 && text[cursorPos - 1] === ' ') {
              if (currentWord) {
                commitTransliteration(false);
              }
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
  }, [readOnly, onChange, inputMode, language, getCurrentWord, currentWord, commitTransliteration]);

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
        setSelectedSuggestionIndex(0);
        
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
  }, [currentWord, inputMode, language, transliterateWord]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    // Handle transliteration navigation
    if (transliterationSuggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedSuggestionIndex((prev) => 
          prev < transliterationSuggestions.length - 1 ? prev + 1 : 0
        );
        return;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedSuggestionIndex((prev) => 
          prev > 0 ? prev - 1 : transliterationSuggestions.length - 1
        );
        return;
      } else if (e.key === 'Tab') {
        e.preventDefault();
        commitTransliteration(true);
        setTransliterationSuggestions([]);
        setSuggestionPosition(null);
        return;
      }
    }

    // Handle space/punctuation for transliteration commit
    if (inputMode === 'transliterate' && language !== 'en' && currentWord) {
      if (e.key === ' ' || e.key === 'Enter' || /[.,!?;:]/.test(e.key)) {
        e.preventDefault();
        commitTransliteration(e.key === ' ');
        setTransliterationSuggestions([]);
        setSuggestionPosition(null);
        if (e.key !== ' ') {
          setTimeout(() => {
            document.execCommand('insertText', false, e.key);
          }, 10);
        }
        return;
      }
    }

    // Keyboard shortcuts
    if (e.ctrlKey || e.metaKey) {
      switch (e.key.toLowerCase()) {
        case 'b':
          e.preventDefault();
          execCommand('bold');
          break;
        case 'i':
          e.preventDefault();
          execCommand('italic');
          break;
        case 'u':
          e.preventDefault();
          execCommand('underline');
          break;
        case 'z':
          e.preventDefault();
          if (e.shiftKey) {
            execCommand('redo');
          } else {
            execCommand('undo');
          }
          break;
      }
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar - matching script layout */}
      {toolbarOpen && (
        <div 
          className="sticky top-0 z-40 border-b px-4 py-2" 
          style={{ 
            backgroundColor: 'hsl(var(--card))', 
            borderColor: 'hsl(var(--border))' 
          }}
        >
          <div className="flex items-center justify-between gap-4">
            {/* Left: Font Controls + Text Formatting */}
            <div className="flex items-center gap-1">
              <FontSelector font={font} onFontChange={onFontChange} />
              <FontSizeSelector fontSize={fontSize} onFontSizeChange={onFontSizeChange} />
              
              <Separator orientation="vertical" className="h-6 mx-2" />
              
              <Button
                variant="ghost"
                size="icon"
                onClick={() => execCommand('bold')}
                className="h-8 w-8"
                title="Bold (Ctrl+B)"
              >
                <Bold className="w-4 h-4" />
              </Button>
              
              <Button
                variant="ghost"
                size="icon"
                onClick={() => execCommand('italic')}
                className="h-8 w-8"
                title="Italic (Ctrl+I)"
              >
                <Italic className="w-4 h-4" />
              </Button>
              
              <Button
                variant="ghost"
                size="icon"
                onClick={() => execCommand('underline')}
                className="h-8 w-8"
                title="Underline (Ctrl+U)"
              >
                <Underline className="w-4 h-4" />
              </Button>
              
              <Button
                variant="ghost"
                size="icon"
                onClick={() => execCommand('strikeThrough')}
                className="h-8 w-8"
                title="Strikethrough"
              >
                <Strikethrough className="w-4 h-4" />
              </Button>
              
              <Separator orientation="vertical" className="h-6 mx-2" />
              
              {/* Alignment */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => execCommand('justifyLeft')}
                className="h-8 w-8"
                title="Align Left"
              >
                <AlignLeft className="w-4 h-4" />
              </Button>
              
              <Button
                variant="ghost"
                size="icon"
                onClick={() => execCommand('justifyCenter')}
                className="h-8 w-8"
                title="Align Center"
              >
                <AlignCenter className="w-4 h-4" />
              </Button>
              
              <Button
                variant="ghost"
                size="icon"
                onClick={() => execCommand('justifyRight')}
                className="h-8 w-8"
                title="Align Right"
              >
                <AlignRight className="w-4 h-4" />
              </Button>
              
              <Button
                variant="ghost"
                size="icon"
                onClick={() => execCommand('justifyFull')}
                className="h-8 w-8"
                title="Justify"
              >
                <AlignJustify className="w-4 h-4" />
              </Button>
            </div>

            {/* Center: Lists, Checklists, Emojis, Images, Line Spacing */}
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => execCommand('insertUnorderedList')}
                className="h-8 w-8"
                title="Bullet List"
              >
                <List className="w-4 h-4" />
              </Button>
              
              <Button
                variant="ghost"
                size="icon"
                onClick={() => execCommand('insertOrderedList')}
                className="h-8 w-8"
                title="Numbered List"
              >
                <ListOrdered className="w-4 h-4" />
              </Button>
              
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  const checkbox = '☐ ';
                  execCommand('insertText', checkbox);
                }}
                className="h-8 w-8"
                title="Checklist"
              >
                <CheckSquare className="w-4 h-4" />
              </Button>
              
              <Separator orientation="vertical" className="h-6 mx-2" />
              
              {/* Emoji Picker */}
              <Popover open={emojiOpen} onOpenChange={setEmojiOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    title="Insert Emoji"
                  >
                    <Smile className="w-4 h-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 bg-card border-border">
                  <div className="grid grid-cols-10 gap-1">
                    {EMOJI_LIST.map((emoji, index) => (
                      <button
                        key={index}
                        onClick={() => insertEmoji(emoji)}
                        className="text-xl hover:bg-accent p-1 rounded transition-colors"
                        title={emoji}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
              
              {/* Image Insert */}
              <Popover open={imageOpen} onOpenChange={setImageOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    title="Insert Image"
                  >
                    <ImageIcon className="w-4 h-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80 bg-card border-border p-4">
                  <div className="space-y-3">
                    <label className="text-sm font-medium">Image URL</label>
                    <input
                      type="text"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://example.com/image.jpg"
                      className="w-full px-3 py-2 bg-background border border-border rounded-md text-sm"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          insertImage();
                        }
                      }}
                    />
                    <Button onClick={insertImage} size="sm" className="w-full">
                      Insert Image
                    </Button>
                  </div>
                </PopoverContent>
              </Popover>
              
              <Separator orientation="vertical" className="h-6 mx-2" />
              
              {/* Line Spacing */}
              <Select value={lineSpacing} onValueChange={setLineSpacing}>
                <SelectTrigger className="h-8 w-[100px]">
                  <SelectValue placeholder="Spacing" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Single</SelectItem>
                  <SelectItem value="1.15">1.15</SelectItem>
                  <SelectItem value="1.5">1.5</SelectItem>
                  <SelectItem value="2">Double</SelectItem>
                  <SelectItem value="2.5">2.5</SelectItem>
                </SelectContent>
              </Select>
              
              <Button
                variant="ghost"
                size="icon"
                onClick={() => execCommand('insertHorizontalRule')}
                className="h-8 w-8"
                title="Horizontal Line"
              >
                <Minus className="w-4 h-4" />
              </Button>
            </div>

            {/* Right: Undo, Redo, Language */}
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => execCommand('undo')}
                className="h-8 w-8"
                title="Undo (Ctrl+Z)"
              >
                <Undo className="w-4 h-4" />
              </Button>
              
              <Button
                variant="ghost"
                size="icon"
                onClick={() => execCommand('redo')}
                className="h-8 w-8"
                title="Redo (Ctrl+Shift+Z)"
              >
                <Redo className="w-4 h-4" />
              </Button>
              
              <div className="ml-2">
                <LanguageDropdown
                  language={language}
                  inputMode={inputMode}
                  onLanguageChange={(lang, mode) => {
                    onLanguageChange(lang);
                    onInputModeChange(mode);
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Editor Content */}
      <div 
        className="flex-1 relative overflow-y-auto overflow-x-hidden bg-background"
      >
        <div
          className="relative mx-auto shadow-paper my-12"
          style={{
            width: '8.5in',
            maxWidth: 'calc(100% - 48px)',
            minHeight: '11in',
            fontFamily: font,
            fontSize: `${fontSize}pt`,
            backgroundColor: 'hsl(var(--paper-bg))',
            color: 'hsl(var(--foreground))',
            borderRadius: '4px',
          }}
        >
          {/* Paper Texture */}
          <div 
            className="absolute inset-0 opacity-[0.02] pointer-events-none rounded"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
            }}
          />

          {/* Editable Content */}
          <div
            ref={editorRef}
            contentEditable={!readOnly}
            onInput={handleInputWithTransliteration}
            onKeyDown={handleKeyDown}
            className={cn(
              "relative z-10 outline-none min-h-[9in]",
              "prose prose-slate dark:prose-invert max-w-none",
              "[&_img]:max-w-full [&_img]:h-auto [&_img]:rounded-md [&_img]:my-4",
              "[&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6",
              "[&_li]:my-1",
              "p-6 md:p-16", // 🔥 Mobile: 24px (50% more than 16px), Desktop: 64px
              readOnly && "cursor-default select-text"
            )}
            style={{
              whiteSpace: 'pre-wrap',
              wordWrap: 'break-word',
              overflowWrap: 'break-word',
            }}
            data-placeholder={!readOnly && !content ? "Start typing your document..." : undefined}
          />
        </div>
      </div>

      {/* Transliteration Suggestions Dropdown */}
      {transliterationSuggestions.length > 0 && suggestionPosition && (
        <div
          className="fixed z-[9999] bg-popover border border-border rounded-md shadow-lg py-1 min-w-[120px] max-w-[300px]"
          style={{
            top: `${suggestionPosition.top}px`,
            left: `${suggestionPosition.left}px`,
          }}
        >
          {transliterationSuggestions.slice(0, 5).map((suggestion, index) => (
            <button
              key={index}
              className={cn(
                "w-full px-3 py-1.5 text-left text-sm hover:bg-accent transition-colors cursor-pointer",
                index === selectedSuggestionIndex && "bg-accent"
              )}
              onClick={() => {
                replaceCurrentWord(suggestion);
                setTransliterationSuggestions([]);
                setSuggestionPosition(null);
              }}
              onMouseDown={(e) => e.preventDefault()}
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}