import { Language, InputMode } from './LanguageDropdown';
import { MultiPageSuperDocEditor, SuperDocElement, SuperDocElementType } from './MultiPageSuperDocEditor';
import { useMemo } from 'react';

interface SuperDocEditorProps {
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

// Helper to generate unique IDs
const generateId = () => `el-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

// Convert HTML string to elements (simple parser for initial conversion)
const htmlToElements = (html: string): SuperDocElement[] => {
  if (!html || html.trim() === '') {
    return [{ id: generateId(), type: 'paragraph', content: '' }];
  }

  // Simple parsing - in production you'd use a proper HTML parser
  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = html;

  const elements: SuperDocElement[] = [];
  const nodes = Array.from(tempDiv.childNodes);

  if (nodes.length === 0) {
    return [{ id: generateId(), type: 'paragraph', content: html }];
  }

  for (const node of nodes) {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent?.trim();
      if (text) {
        elements.push({
          id: generateId(),
          type: 'paragraph',
          content: text,
        });
      }
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const el = node as HTMLElement;
      const tagName = el.tagName.toLowerCase();
      
      let type: SuperDocElementType = 'paragraph';
      if (tagName === 'h1') type = 'heading1';
      else if (tagName === 'h2') type = 'heading2';
      else if (tagName === 'h3') type = 'heading3';
      else if (tagName === 'blockquote') type = 'quote';
      else if (tagName === 'pre' || tagName === 'code') type = 'code';
      else if (tagName === 'li') type = 'bullet';

      elements.push({
        id: generateId(),
        type,
        content: el.innerHTML || el.textContent || '',
      });
    }
  }

  return elements.length > 0 ? elements : [{ id: generateId(), type: 'paragraph', content: '' }];
};

// Convert elements back to HTML
const elementsToHtml = (elements: SuperDocElement[]): string => {
  return elements.map(el => {
    switch (el.type) {
      case 'heading1':
        return `<h1>${el.content}</h1>`;
      case 'heading2':
        return `<h2>${el.content}</h2>`;
      case 'heading3':
        return `<h3>${el.content}</h3>`;
      case 'quote':
        return `<blockquote>${el.content}</blockquote>`;
      case 'code':
        return `<pre><code>${el.content}</code></pre>`;
      case 'bullet':
        return `<li>${el.content}</li>`;
      case 'numbered':
        return `<li>${el.content}</li>`;
      default:
        return `<p>${el.content}</p>`;
    }
  }).join('\n');
};

export function SuperDocEditor({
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
}: SuperDocEditorProps) {
  // Convert HTML content to elements
  const elements = useMemo(() => htmlToElements(content), [content]);

  const handleAddElement = (type: SuperDocElementType, initialContent = '') => {
    const newElement: SuperDocElement = {
      id: generateId(),
      type,
      content: initialContent,
    };
    const newElements = [...elements, newElement];
    onChange(elementsToHtml(newElements));
  };

  const handleUpdateElement = (id: string, newContent: string) => {
    const newElements = elements.map(el =>
      el.id === id ? { ...el, content: newContent } : el
    );
    onChange(elementsToHtml(newElements));
  };

  const handleDeleteElement = (id: string) => {
    const newElements = elements.filter(el => el.id !== id);
    onChange(elementsToHtml(newElements.length > 0 ? newElements : [{ id: generateId(), type: 'paragraph', content: '' }]));
  };

  const handleChangeElementType = (id: string, type: SuperDocElementType) => {
    const newElements = elements.map(el =>
      el.id === id ? { ...el, type } : el
    );
    onChange(elementsToHtml(newElements));
  };

  return (
    <MultiPageSuperDocEditor
      elements={elements}
      font={font}
      fontSize={fontSize}
      language={language}
      inputMode={inputMode}
      onAddElement={handleAddElement}
      onUpdateElement={handleUpdateElement}
      onDeleteElement={handleDeleteElement}
      onChangeElementType={handleChangeElementType}
      onFontChange={onFontChange}
      onFontSizeChange={onFontSizeChange}
      onLanguageChange={onLanguageChange}
      onInputModeChange={onInputModeChange}
    />
  );
}