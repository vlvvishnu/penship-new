import { ReactTransliterate } from 'react-transliterate';
import 'react-transliterate/dist/index.css';
import { Language } from './LanguageDropdown';

interface TransliterateRichEditorProps {
  content: string;
  font: string;
  fontSize: number;
  onChange: (content: string) => void;
  language: Language;
}

export function TransliterateRichEditor({
  content,
  font,
  fontSize,
  onChange,
  language,
}: TransliterateRichEditorProps) {
  const getLangCode = (lang: Language): string => {
    switch (lang) {
      case 'ta': return 'ta';
      case 'te': return 'te';
      case 'hi': return 'hi';
      case 'ml': return 'ml';
      case 'kn': return 'kn';
      default: return 'hi';
    }
  };

  return (
    <div 
      className="w-full min-h-[calc(100vh-200px)] bg-paper-bg shadow-paper rounded-lg p-8 md:p-12"
      style={{
        fontFamily: font,
        fontSize: `${fontSize}pt`,
        maxWidth: '8.5in',
        margin: '2rem auto',
      }}
    >
      <ReactTransliterate
        value={content.replace(/<[^>]*>/g, '')}
        onChangeText={onChange}
        lang={getLangCode(language)}
        placeholder="Start writing your document..."
        className="w-full min-h-[500px] outline-none"
        style={{
          fontFamily: font,
          fontSize: `${fontSize}pt`,
          lineHeight: 1.6,
        }}
        renderComponent={(props) => (
          <textarea
            {...props}
            className="w-full min-h-[500px] outline-none border-none resize-none bg-transparent"
            style={{
              fontFamily: font,
              fontSize: `${fontSize}pt`,
              lineHeight: 1.6,
            }}
          />
        )}
      />
    </div>
  );
}
