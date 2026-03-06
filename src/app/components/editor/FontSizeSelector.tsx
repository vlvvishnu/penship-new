import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/app/components/ui/select';

interface FontSizeSelectorProps {
  fontSize: number;
  onFontSizeChange: (size: number) => void;
}

const FONT_SIZES = [8, 9, 10, 11, 12, 13, 14, 16, 18, 20, 24, 28, 32, 36, 48, 72];

export function FontSizeSelector({ fontSize, onFontSizeChange }: FontSizeSelectorProps) {
  return (
    <Select value={fontSize.toString()} onValueChange={(value) => onFontSizeChange(Number(value))}>
      <SelectTrigger className="w-[80px] h-8 bg-toolbar-bg border-border">
        <SelectValue placeholder="Size" />
      </SelectTrigger>
      <SelectContent className="bg-popover border-border">
        {FONT_SIZES.map((size) => (
          <SelectItem key={size} value={size.toString()}>
            {size}pt
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}