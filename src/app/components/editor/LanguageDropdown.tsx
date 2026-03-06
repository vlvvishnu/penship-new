import { Globe, ChevronRight } from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from '@/app/components/ui/dropdown-menu';

export type Language = 
  | 'en'   // English
  | 'ta'   // Tamil
  | 'te'   // Telugu
  | 'hi'   // Hindi
  | 'kn'   // Kannada
  | 'ml'   // Malayalam
  | 'bn'   // Bengali
  | 'gu'   // Gujarati
  | 'mr'   // Marathi
  | 'pa'   // Punjabi
  | 'sa';  // Sanskrit

export type InputMode = 'native' | 'transliterate';

interface LanguageDropdownProps {
  language: Language;
  inputMode: InputMode;
  onLanguageChange: (lang: Language, mode: InputMode) => void;
}

const LANGUAGES: { value: Language; label: string; font: string }[] = [
  { value: 'en', label: 'English', font: 'Courier Prime' },
  { value: 'ta', label: 'தமிழ் (Tamil)', font: 'Noto Sans Tamil' },
  { value: 'te', label: 'తెలుగు (Telugu)', font: 'Noto Sans Telugu' },
  { value: 'hi', label: 'हिन्दी (Hindi)', font: 'Noto Sans Devanagari' },
  { value: 'kn', label: 'ಕನ್ನಡ (Kannada)', font: 'Noto Sans Kannada' },
  { value: 'ml', label: 'മലയാളം (Malayalam)', font: 'Noto Sans Malayalam' },
  { value: 'bn', label: 'বাংলা (Bengali)', font: 'Noto Sans Bengali' },
  { value: 'gu', label: 'ગુજરાતી (Gujarati)', font: 'Noto Sans Gujarati' },
  { value: 'mr', label: 'मराठी (Marathi)', font: 'Noto Sans Devanagari' },
  { value: 'pa', label: 'ਪੰਜਾਬੀ (Punjabi)', font: 'Noto Sans Gurmukhi' },
  { value: 'sa', label: 'संस्कृत (Sanskrit)', font: 'Noto Sans Devanagari' },
];

export function getFontForLanguage(lang: Language): string {
  return LANGUAGES.find(l => l.value === lang)?.font || 'Courier Prime';
}

export function LanguageDropdown({ language, inputMode, onLanguageChange }: LanguageDropdownProps) {
  const currentLang = LANGUAGES.find(l => l.value === language) || LANGUAGES[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-2 h-8">
          <Globe className="w-4 h-4" />
          <span className="hidden md:inline text-xs">{currentLang.label.split(' ')[0]}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 max-h-[400px] overflow-y-auto z-[250]">
        <DropdownMenuLabel>Language</DropdownMenuLabel>
        <DropdownMenuSeparator />
        
        {LANGUAGES.map((lang) => {
          // English doesn't need sub-menu
          if (lang.value === 'en') {
            return (
              <DropdownMenuItem
                key={lang.value}
                onClick={() => onLanguageChange(lang.value, 'native')}
                className={language === lang.value ? 'bg-muted' : ''}
              >
                {lang.label}
              </DropdownMenuItem>
            );
          }
          
          // All other languages have sub-menu for input mode
          return (
            <DropdownMenuSub key={lang.value}>
              <DropdownMenuSubTrigger className={language === lang.value ? 'bg-muted' : ''}>
                {lang.label}
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                <DropdownMenuItem
                  onClick={() => onLanguageChange(lang.value, 'native')}
                  className={language === lang.value && inputMode === 'native' ? 'bg-muted' : ''}
                >
                  Native Keyboard
                  {language === lang.value && inputMode === 'native' && (
                    <span className="ml-auto text-primary">✓</span>
                  )}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onLanguageChange(lang.value, 'transliterate')}
                  className={language === lang.value && inputMode === 'transliterate' ? 'bg-muted' : ''}
                >
                  Transliterate
                  {language === lang.value && inputMode === 'transliterate' && (
                    <span className="ml-auto text-primary">✓</span>
                  )}
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}