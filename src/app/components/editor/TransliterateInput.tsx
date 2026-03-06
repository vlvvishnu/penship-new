import { ReactTransliterate } from 'react-transliterate';
import 'react-transliterate/dist/index.css';
import { Language } from './LanguageDropdown';

interface TransliterateInputProps {
  value: string;
  onChange: (value: string) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  onFocus: () => void;
  placeholder: string;
  className: string;
  language: Language;
  style?: React.CSSProperties;
}

export function TransliterateInput({
  value,
  onChange,
  onKeyDown,
  onFocus,
  placeholder,
  className,
  language,
  style,
}: TransliterateInputProps) {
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
    <ReactTransliterate
      value={value}
      onChangeText={onChange}
      lang={getLangCode(language)}
      placeholder={placeholder}
      className={className}
      style={style}
      onKeyDown={onKeyDown}
      onFocus={onFocus}
      renderComponent={(props) => (
        <div
          {...props}
          contentEditable
          suppressContentEditableWarning
        />
      )}
    />
  );
}
