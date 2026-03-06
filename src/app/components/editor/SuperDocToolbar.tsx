import { Editor } from '@tiptap/react';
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
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  Minus,
  Type,
  Quote,
  Code,
} from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { Separator } from '@/app/components/ui/separator';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/app/components/ui/popover';
import { useState } from 'react';
import { FontSelector } from './FontSelector';
import { FontSizeSelector } from './FontSizeSelector';
import { LanguageDropdown, Language, InputMode } from './LanguageDropdown';
import { SuperDocElementType } from './MultiPageSuperDocEditor';

interface SuperDocToolbarProps {
  editor?: Editor | null;
  font: string;
  fontSize: number;
  language: Language;
  inputMode: InputMode;
  onFontChange: (font: string) => void;
  onFontSizeChange: (size: number) => void;
  onLanguageChange: (language: Language) => void;
  onInputModeChange: (mode: InputMode) => void;
  // Element-based mode props
  activeElementType?: SuperDocElementType;
  activeElementId?: string | null;
  onAddElement?: (type: SuperDocElementType, content?: string) => void;
  onChangeElementType?: (type: SuperDocElementType) => void;
  readOnly?: boolean;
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

export function SuperDocToolbar({ 
  editor, 
  font,
  fontSize,
  language,
  inputMode,
  onFontChange,
  onFontSizeChange,
  onLanguageChange,
  onInputModeChange,
  // Element-based mode props
  activeElementType,
  activeElementId,
  onAddElement,
  onChangeElementType,
  readOnly = false,
}: SuperDocToolbarProps) {
  const [emojiOpen, setEmojiOpen] = useState(false);

  // Detect element-based mode: if we have these props and no editor
  const elementBasedMode = !editor && (onAddElement !== undefined || onChangeElementType !== undefined);

  // Element-based mode handlers
  const handleElementFormatting = (command: string) => {
    if (!activeElementId) return;
    
    const activeElement = document.getElementById(`element-${activeElementId}`);
    if (!activeElement) return;

    document.execCommand(command, false);
    activeElement.focus();
  };

  const handleElementType = (type: SuperDocElementType) => {
    if (!activeElementId || !onChangeElementType) return;
    onChangeElementType(type);
  };

  const handleAddElement = (type: SuperDocElementType) => {
    if (!onAddElement) return;
    onAddElement(type);
  };

  const insertEmojiElement = (emoji: string) => {
    if (elementBasedMode && activeElementId) {
      const activeElement = document.getElementById(`element-${activeElementId}`);
      if (activeElement) {
        document.execCommand('insertText', false, emoji);
      }
    } else if (editor) {
      editor.chain().focus().insertContent(emoji).run();
    }
    setEmojiOpen(false);
  };

  // If element-based mode and no editor
  if (elementBasedMode) {
    return (
      <div className="sticky top-0 z-10 flex items-center gap-1 p-2 bg-toolbar-bg border border-border rounded-lg flex-wrap">
        {/* Text Formatting */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleElementFormatting('bold')}
          title="Bold (Ctrl+B)"
        >
          <Bold className="w-4 h-4" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleElementFormatting('italic')}
          title="Italic (Ctrl+I)"
        >
          <Italic className="w-4 h-4" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleElementFormatting('underline')}
          title="Underline (Ctrl+U)"
        >
          <Underline className="w-4 h-4" />
        </Button>

        <Separator orientation="vertical" className="h-6 mx-1" />

        {/* Element Types */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleElementType('heading1')}
          title="Heading 1"
        >
          <Heading1 className="w-4 h-4" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleElementType('heading2')}
          title="Heading 2"
        >
          <Heading2 className="w-4 h-4" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleElementType('heading3')}
          title="Heading 3"
        >
          <Heading3 className="w-4 h-4" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleElementType('paragraph')}
          title="Paragraph"
        >
          <Type className="w-4 h-4" />
        </Button>

        <Separator orientation="vertical" className="h-6 mx-1" />

        {/* Lists */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleAddElement('bullet')}
          title="Bullet List"
        >
          <List className="w-4 h-4" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleAddElement('numbered')}
          title="Numbered List"
        >
          <ListOrdered className="w-4 h-4" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleAddElement('quote')}
          title="Quote"
        >
          <Quote className="w-4 h-4" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleAddElement('code')}
          title="Code Block"
        >
          <Code className="w-4 h-4" />
        </Button>

        <Separator orientation="vertical" className="h-6 mx-1" />

        {/* Emoji */}
        <Popover open={emojiOpen} onOpenChange={setEmojiOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              title="Insert Emoji"
            >
              <Smile className="w-4 h-4" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80 bg-toolbar-bg border-border">
            <div className="grid grid-cols-10 gap-1">
              {EMOJI_LIST.map((emoji, index) => (
                <button
                  key={index}
                  onClick={() => insertEmojiElement(emoji)}
                  className="text-xl hover:bg-accent p-1 rounded transition-colors"
                  title={emoji}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </PopoverContent>
        </Popover>

        <Separator orientation="vertical" className="h-6 mx-1" />

        {/* Font Selector */}
        <FontSelector
          font={font}
          onFontChange={onFontChange}
        />

        {/* Font Size Selector */}
        <FontSizeSelector
          fontSize={fontSize}
          onFontSizeChange={onFontSizeChange}
        />

        <Separator orientation="vertical" className="h-6 mx-1" />

        {/* Language Dropdown */}
        <LanguageDropdown
          language={language}
          inputMode={inputMode}
          onLanguageChange={(lang, mode) => {
            onLanguageChange(lang);
            onInputModeChange(mode);
          }}
        />
      </div>
    );
  }

  // Original TipTap mode
  if (!editor) {
    return null;
  }

  const addImage = () => {
    const url = window.prompt('Enter image URL:');
    if (url) {
      editor.chain().focus().setImage({ src: url }).run();
    }
  };

  return (
    <div className="sticky top-0 z-40 border-b" style={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))' }}>
      {/* Text Formatting */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleBold().run()}
        className={editor.isActive('bold') ? 'bg-accent' : ''}
        title="Bold (Ctrl+B)"
      >
        <Bold className="w-4 h-4" />
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleItalic().run()}
        className={editor.isActive('italic') ? 'bg-accent' : ''}
        title="Italic (Ctrl+I)"
      >
        <Italic className="w-4 h-4" />
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        className={editor.isActive('underline') ? 'bg-accent' : ''}
        title="Underline (Ctrl+U)"
      >
        <Underline className="w-4 h-4" />
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleStrike().run()}
        className={editor.isActive('strike') ? 'bg-accent' : ''}
        title="Strikethrough"
      >
        <Strikethrough className="w-4 h-4" />
      </Button>

      <Separator orientation="vertical" className="h-6 mx-1" />

      {/* Headings */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        className={editor.isActive('heading', { level: 1 }) ? 'bg-accent' : ''}
        title="Heading 1"
      >
        <Heading1 className="w-4 h-4" />
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        className={editor.isActive('heading', { level: 2 }) ? 'bg-accent' : ''}
        title="Heading 2"
      >
        <Heading2 className="w-4 h-4" />
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        className={editor.isActive('heading', { level: 3 }) ? 'bg-accent' : ''}
        title="Heading 3"
      >
        <Heading3 className="w-4 h-4" />
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()}
        className={editor.isActive('heading', { level: 4 }) ? 'bg-accent' : ''}
        title="Heading 4"
      >
        <Heading4 className="w-4 h-4" />
      </Button>

      <Separator orientation="vertical" className="h-6 mx-1" />

      {/* Lists */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        className={editor.isActive('bulletList') ? 'bg-accent' : ''}
        title="Bullet List"
      >
        <List className="w-4 h-4" />
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        className={editor.isActive('orderedList') ? 'bg-accent' : ''}
        title="Numbered List"
      >
        <ListOrdered className="w-4 h-4" />
      </Button>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().toggleTaskList().run()}
        className={editor.isActive('taskList') ? 'bg-accent' : ''}
        title="Task List"
      >
        <CheckSquare className="w-4 h-4" />
      </Button>

      <Separator orientation="vertical" className="h-6 mx-1" />

      {/* Emoji */}
      <Popover open={emojiOpen} onOpenChange={setEmojiOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            title="Insert Emoji"
          >
            <Smile className="w-4 h-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80 bg-toolbar-bg border-border">
          <div className="grid grid-cols-10 gap-1">
            {EMOJI_LIST.map((emoji, index) => (
              <button
                key={index}
                onClick={() => insertEmojiElement(emoji)}
                className="text-xl hover:bg-accent p-1 rounded transition-colors"
                title={emoji}
              >
                {emoji}
              </button>
            ))}
          </div>
        </PopoverContent>
      </Popover>

      {/* Image */}
      <Button
        variant="ghost"
        size="sm"
        onClick={addImage}
        title="Insert Image"
      >
        <ImageIcon className="w-4 h-4" />
      </Button>

      {/* Page Break */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => editor.chain().focus().setPageBreak().run()}
        title="Insert Page Break (Cmd/Ctrl+Enter)"
      >
        <Minus className="w-4 h-4" />
      </Button>

      <Separator orientation="vertical" className="h-6 mx-1" />

      {/* Font Selector */}
      <FontSelector
        font={font}
        onFontChange={onFontChange}
      />

      {/* Font Size Selector */}
      <FontSizeSelector
        fontSize={fontSize}
        onFontSizeChange={onFontSizeChange}
      />

      <Separator orientation="vertical" className="h-6 mx-1" />

      {/* Language Dropdown */}
      <LanguageDropdown
        language={language}
        inputMode={inputMode}
        onLanguageChange={(lang, mode) => {
          onLanguageChange(lang);
          onInputModeChange(mode);
        }}
      />
    </div>
  );
}