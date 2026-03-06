import { EditorContent, Editor } from '@tiptap/react';
import { useEffect, useRef, useState, useMemo } from 'react';
import { useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import Image from '@tiptap/extension-image';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Placeholder from '@tiptap/extension-placeholder';
import { PageBreak } from './PageBreakExtension';
import { SuperDocToolbar } from './SuperDocToolbar';
import { Language, InputMode } from './LanguageDropdown';

interface MultiPageEditorProps {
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
}

const PAGE_HEIGHT = 9 * 96; // 9 inches * 96 DPI (content area without margins)

export function MultiPageEditor({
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
}: MultiPageEditorProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pageCount, setPageCount] = useState(1);

  // Memoize extensions
  const extensions = useMemo(() => [
    StarterKit.configure({
      heading: {
        levels: [1, 2, 3, 4, 5, 6],
      },
    }),
    TextStyle,
    Color,
    Image,
    TaskList,
    TaskItem.configure({
      nested: true,
    }),
    Placeholder.configure({
      placeholder: 'Start writing your document...',
    }),
    PageBreak,
  ], []);

  const editor = useEditor({
    extensions,
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
      // Calculate pages on next tick to allow DOM to update
      setTimeout(() => {
        updatePageCount();
      }, 0);
    },
    editorProps: {
      attributes: {
        class: 'focus:outline-none',
        style: `font-family: ${font}; font-size: ${fontSize}pt; line-height: 1.5;`,
      },
    },
  });

  const updatePageCount = () => {
    if (!containerRef.current) return;
    
    // Get the actual content height
    const editorElement = containerRef.current.querySelector('.ProseMirror');
    if (!editorElement) return;
    
    const contentHeight = editorElement.scrollHeight;
    const calculatedPages = Math.max(1, Math.ceil(contentHeight / PAGE_HEIGHT));
    
    setPageCount(calculatedPages);
  };

  useEffect(() => {
    // Update page count when content changes
    if (editor) {
      editor.on('update', updatePageCount);
      // Initial calculation
      setTimeout(updatePageCount, 100);
    }
    
    return () => {
      if (editor) {
        editor.off('update', updatePageCount);
      }
    };
  }, [editor]);

  useEffect(() => {
    // Recalculate on resize
    const resizeObserver = new ResizeObserver(updatePageCount);
    
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    
    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  // Update editor attributes when font or fontSize changes
  useEffect(() => {
    if (editor) {
      editor.view.dom.style.fontFamily = font;
      editor.view.dom.style.fontSize = `${fontSize}pt`;
      // Recalculate pages after font change
      setTimeout(updatePageCount, 100);
    }
  }, [font, fontSize, editor]);

  // Cleanup editor on unmount
  useEffect(() => {
    return () => {
      editor?.destroy();
    };
  }, [editor]);

  if (!editor) {
    return null;
  }

  return (
    <>
      {/* Toolbar - sticky positioned relative to parent scroll */}
      <div className="sticky top-0 z-10 bg-[hsl(220,20%,10%)] pb-4 pt-4">
        <div className="max-w-[8.5in] mx-auto">
          <SuperDocToolbar 
            editor={editor}
            font={font}
            fontSize={fontSize}
            language={language}
            inputMode={inputMode}
            onFontChange={onFontChange}
            onFontSizeChange={onFontSizeChange}
            onLanguageChange={onLanguageChange}
            onInputModeChange={onInputModeChange}
          />
        </div>
      </div>

      {/* Multi-page content */}
      <div className="superdoc-pages-wrapper flex flex-col items-center gap-8 pb-8">
        {Array.from({ length: pageCount }).map((_, pageIndex) => (
          <div
            key={pageIndex}
            className="superdoc-page-sheet"
            style={{
              width: '8.5in',
              minHeight: '11in',
              background: 'hsl(220, 18%, 12%)',
              boxShadow: '0 0 0 1px hsl(220, 14%, 18%), 0 4px 6px -1px rgba(0, 0, 0, 0.5), 0 2px 4px -1px rgba(0, 0, 0, 0.3)',
              position: 'relative',
              padding: '1in',
            }}
          >
            {pageIndex === 0 && (
              <div ref={containerRef} className="superdoc-page-content">
                <EditorContent editor={editor} />
              </div>
            )}
            
            {/* Page number */}
            <div
              className="superdoc-page-number"
              style={{
                position: 'absolute',
                bottom: '0.5in',
                right: '1in',
                fontSize: '10pt',
                color: 'hsl(215, 20%, 65%)',
                fontFamily: 'monospace',
              }}
            >
              {pageIndex + 1}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}