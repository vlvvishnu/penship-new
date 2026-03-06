import { useState, useRef, useEffect } from 'react';
import { Switch } from '@/app/components/ui/switch';
import { Label } from '@/app/components/ui/label';
import { Button } from '@/app/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/app/components/ui/dropdown-menu';
import { FileDown, Plus, MoreHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface TitlePageData {
  title: string;
  writtenBy: string;
  draft: string;
  date: string;
  contact: string;
  showCopyright: boolean;
  includeTitlePage: boolean;
}

interface TitlePageEditorProps {
  titlePage: TitlePageData;
  onChange: (data: TitlePageData) => void;
  onExportPDF?: () => void;
  onInsertIntoScreenplay?: () => void;
  scriptTitle?: string;
}

export function TitlePageEditor({
  titlePage,
  onChange,
  onExportPDF,
  onInsertIntoScreenplay,
  scriptTitle,
}: TitlePageEditorProps) {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  
  // Sync script title to title page if title page title is empty
  useEffect(() => {
    if (!titlePage.title && scriptTitle && scriptTitle !== 'Untitled Script') {
      onChange({ ...titlePage, title: scriptTitle });
    }
  }, [scriptTitle]);

  const updateField = (field: keyof TitlePageData, value: string | boolean) => {
    onChange({ ...titlePage, [field]: value });
  };

  const currentYear = new Date().getFullYear();
  const formattedDate = titlePage.date || new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="flex-1 overflow-auto">
      {/* Paper Background */}
      <div className="relative min-h-full bg-gradient-to-br from-muted/30 to-muted/10 dark:from-background dark:to-muted/20 p-4 sm:p-8">
        {/* Paper Texture */}
        <div 
          className="absolute inset-0 opacity-[0.03] dark:opacity-[0.02] pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          }}
        />

        {/* Centered Title Page Preview */}
        <div 
          className="relative mx-auto bg-card shadow-[0_8px_32px_rgba(0,0,0,0.1)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.3)] rounded-sm border border-border/30"
          style={{ maxWidth: '500px', minHeight: '700px' }}
        >
          {/* Folded Corner */}
          <div className="absolute top-0 right-0 w-10 h-10 overflow-hidden pointer-events-none">
            <div className="absolute -top-5 -right-5 w-10 h-10 bg-gradient-to-br from-muted to-muted-foreground/20 rotate-45 shadow-sm" />
          </div>

          {/* Editable Title Page Content */}
          <div 
            className="px-8 py-16 flex flex-col items-center justify-center min-h-[700px] text-center font-mono"
            style={{ fontFamily: "'Courier Prime', 'Courier New', monospace" }}
          >
            {/* Title */}
            <EditableField
              value={titlePage.title}
              placeholder="UNTITLED"
              onChange={(v) => updateField('title', v)}
              className="text-2xl font-bold uppercase tracking-widest mb-16"
            />

            {/* Written by */}
            <div className="mb-12">
              <p className="text-muted-foreground text-sm mb-2">by</p>
              <EditableField
                value={titlePage.writtenBy}
                placeholder="Author Name"
                onChange={(v) => updateField('writtenBy', v)}
                className="font-semibold text-base"
              />
            </div>

            {/* Draft & Date */}
            <div className="space-y-2 text-sm text-muted-foreground mb-auto">
              <EditableField
                value={titlePage.draft}
                placeholder="Draft v1.0"
                onChange={(v) => updateField('draft', v)}
                className="text-sm"
              />
              <EditableField
                value={titlePage.date}
                placeholder={formattedDate}
                onChange={(v) => updateField('date', v)}
                className="text-sm"
              />
            </div>

            {/* Contact & Copyright */}
            <div className="mt-auto pt-16 space-y-2 text-xs text-muted-foreground">
              <EditableField
                value={titlePage.contact}
                placeholder="email@example.com"
                onChange={(v) => updateField('contact', v)}
                className="text-xs"
              />
              
              {/* Copyright Toggle */}
              <div className="flex items-center justify-center gap-2 pt-4">
                <Switch
                  id="copyright-toggle"
                  checked={titlePage.showCopyright}
                  onCheckedChange={(checked) => updateField('showCopyright', checked)}
                />
                <Label htmlFor="copyright-toggle" className="text-xs cursor-pointer">
                  © {currentYear}
                </Label>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-center gap-3 mt-6 pb-16 sm:pb-0">
          {/* Mobile: Include toggle + More dropdown */}
          {isMobile ? (
            <>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-muted/50 border border-border rounded-md">
                <Switch
                  id="include-title-page-mobile"
                  checked={titlePage.includeTitlePage ?? true}
                  onCheckedChange={(checked) => updateField('includeTitlePage', checked)}
                  className="h-4 w-8 data-[state=checked]:bg-primary data-[state=unchecked]:bg-input [&>span]:h-3 [&>span]:w-3 [&>span]:data-[state=checked]:translate-x-4"
                />
                <Label htmlFor="include-title-page-mobile" className="text-xs font-medium cursor-pointer whitespace-nowrap">
                  Include as first page
                </Label>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm">
                    <MoreHorizontal className="w-4 h-4 mr-2" />
                    More
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48 bg-popover border border-border z-50">
                  <DropdownMenuItem onClick={onExportPDF}>
                    <FileDown className="w-4 h-4 mr-2" />
                    Export PDF
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={onInsertIntoScreenplay}>
                    <Plus className="w-4 h-4 mr-2" />
                    Insert into Script
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            /* Desktop: Separate buttons */
            <>
              <Button variant="outline" size="sm" onClick={onExportPDF}>
                <FileDown className="w-4 h-4 mr-2" />
                Export PDF
              </Button>
              
              <div className="flex items-center gap-2 px-3 py-1.5 bg-muted/50 border border-border rounded-md">
                <Switch
                  id="include-title-page"
                  checked={titlePage.includeTitlePage ?? true}
                  onCheckedChange={(checked) => updateField('includeTitlePage', checked)}
                  className="h-4 w-8 data-[state=checked]:bg-primary data-[state=unchecked]:bg-input [&>span]:h-3 [&>span]:w-3 [&>span]:data-[state=checked]:translate-x-4"
                />
                <Label htmlFor="include-title-page" className="text-xs font-medium cursor-pointer whitespace-nowrap">
                  Include as first page
                </Label>
              </div>
              
              <Button size="sm" onClick={onInsertIntoScreenplay}>
                <Plus className="w-4 h-4 mr-2" />
                Insert into Script
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

interface EditableFieldProps {
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
  className?: string;
}

function EditableField({ value, placeholder, onChange, className }: EditableFieldProps) {
  const [isEditing, setIsEditing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  if (isEditing) {
    return (
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onBlur={() => setIsEditing(false)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            setIsEditing(false);
          }
        }}
        placeholder={placeholder}
        className={cn(
          "bg-transparent border-b border-dashed border-primary/50 text-center outline-none",
          "focus:border-primary transition-colors min-w-[100px]",
          className
        )}
      />
    );
  }

  return (
    <span
      onClick={() => setIsEditing(true)}
      className={cn(
        "cursor-pointer hover:bg-muted/50 px-2 py-1 rounded transition-colors",
        !value && "text-muted-foreground/60 italic",
        className
      )}
    >
      {value || placeholder}
    </span>
  );
}
