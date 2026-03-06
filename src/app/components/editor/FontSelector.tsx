import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/components/ui/select';

interface FontSelectorProps {
  font: string;
  onFontChange: (font: string) => void;
}

const FONTS = [
  { value: 'Courier Prime', label: 'Courier Prime' },
  { value: 'Arial', label: 'Arial' },
  { value: 'Times New Roman', label: 'Times New Roman' },
  { value: 'Georgia', label: 'Georgia' },
  { value: 'Verdana', label: 'Verdana' },
  { value: 'IBM Plex Sans', label: 'IBM Plex Sans' },
  { value: 'JetBrains Mono', label: 'JetBrains Mono' },
  { value: 'Noto Sans Tamil', label: 'Noto Sans Tamil' },
  { value: 'Noto Sans Telugu', label: 'Noto Sans Telugu' },
  { value: 'Noto Sans Devanagari', label: 'Noto Sans Devanagari' },
];

export function FontSelector({ font, onFontChange }: FontSelectorProps) {
  return (
    <Select value={font} onValueChange={onFontChange}>
      <SelectTrigger className="w-[160px] h-8 bg-toolbar-bg border-border">
        <SelectValue placeholder="Font" />
      </SelectTrigger>
      <SelectContent className="bg-popover border-border">
        {FONTS.map((f) => (
          <SelectItem key={f.value} value={f.value} style={{ fontFamily: f.value }}>
            {f.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}