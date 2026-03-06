import { Link } from 'react-router-dom';
import { Button } from '@/app/components/ui/button';
import { AutoSizeInput } from '@/app/components/ui/auto-size-input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/app/components/ui/dropdown-menu';
import {
  ArrowLeft, Save, Moon, Sun, Shield, ShieldCheck,
  Loader2, FileDown, Share2, MoreVertical, EyeOff
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface EditorHeaderProps {
  title: string;
  onTitleChange: (title: string) => void;
  isScript: boolean;
  saving: boolean;
  onSave: () => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  copyrightStatus: string | null;
  copyrightLoading: boolean;
  onOpenCopyright: () => void;
  hasContent: boolean;
  onExportPDF: () => void;
  onOpenShare: () => void;
  hideUI: boolean;
  onToggleHideUI: () => void;
}

export function EditorHeader({
  title,
  onTitleChange,
  isScript,
  saving,
  onSave,
  theme,
  toggleTheme,
  copyrightStatus,
  copyrightLoading,
  onOpenCopyright,
  hasContent,
  onExportPDF,
  onOpenShare,
  hideUI,
  onToggleHideUI,
}: EditorHeaderProps) {
  // Hide UI mode: floating pill CTAs (no fixed bar)
  if (hideUI) {
    return (
      <>
        {/* Top-left floating CTA */}
        <div
          className={cn(
            "fixed top-3 left-3 z-[200]",
            "flex items-center gap-2 px-3 py-2 rounded-lg",
            "bg-background/80 backdrop-blur-lg",
            "border border-border/40",
            "transition-all duration-200"
          )}
        >
          <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-muted/50" asChild>
            <Link to="/dashboard">
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </Button>
          <div className="flex items-center gap-3">
            <span className="font-semibold text-sm mr-4">{title}</span>
            <span className="text-xs px-2 py-0.5 bg-muted/60 rounded-sm text-muted-foreground">
              {isScript ? 'Script' : 'Super Doc'}
            </span>
          </div>
        </div>
        {/* Top-right floating CTA */}
        <div
          className={cn(
            "fixed top-3 right-3 z-[200]",
            "flex items-center gap-2 px-2 py-1.5 rounded-lg",
            "bg-background/80 backdrop-blur-lg",
            "border border-border/40",
            "transition-all duration-200"
          )}
        >
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onToggleHideUI}
            className="h-8 px-3 text-sm hover:bg-muted/50"
          >
            Show UI
          </Button>
          <Button 
            size="sm" 
            onClick={onSave} 
            disabled={saving} 
            className="h-8 px-3 bg-primary hover:bg-primary/90 text-primary-foreground font-medium"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span className="ml-1.5 text-sm">Save</span>
          </Button>
        </div>
      </>
    );
  }

  // Normal fixed header bar
  const baseClasses = cn(
    "fixed top-0 left-0 right-0 z-[200]",
    "bg-card/95 backdrop-blur-md border-b border-border/50",
    "shadow-[0_2px_8px_rgba(0,0,0,0.1)]"
  );

  return (
    <header className={baseClasses}>
      <div className="flex items-center justify-between px-4 h-12">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
            <Link to="/dashboard">
              <ArrowLeft className="w-4 h-4" />
            </Link>
          </Button>
          <div className="flex items-center gap-6">
            <AutoSizeInput
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              className="border-0 bg-transparent font-semibold text-base h-8 px-2 focus-visible:ring-0 focus-visible:ring-offset-0"
              minWidth={60}
              maxWidth={300}
            />
            <span className="text-xs px-2 py-0.5 bg-muted rounded-sm text-muted-foreground shrink-0">
              {isScript ? 'Script' : 'Super Doc'}
            </span>
          </div>
        </div>

        {/* Right side: Copyright, More, Save */}
        <div className="flex items-center gap-2">
          {/* Copyright Button */}
          <Button
            variant={copyrightStatus === 'protected' ? 'default' : 'outline'}
            size="sm"
            onClick={onOpenCopyright}
            disabled={copyrightLoading || !hasContent}
            className={copyrightStatus === 'protected' ? 'bg-primary' : ''}
          >
            {copyrightLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span className="hidden sm:inline ml-1.5">Protecting...</span>
              </>
            ) : copyrightStatus === 'protected' ? (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span className="hidden sm:inline ml-1.5">Protected</span>
              </>
            ) : (
              <>
                <Shield className="w-4 h-4" />
                <span className="hidden sm:inline ml-1.5">Copyright</span>
              </>
            )}
          </Button>

          {/* More Dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                <MoreVertical className="w-4 h-4" />
                <span className="hidden sm:inline ml-1.5">More</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 bg-popover border border-border z-[250]">
              <DropdownMenuItem onClick={toggleTheme}>
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-4 h-4 mr-2" />
                    Light Mode
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 mr-2" />
                    Dark Mode
                  </>
                )}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onExportPDF} disabled={!hasContent}>
                <FileDown className="w-4 h-4 mr-2" />
                Download as PDF
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onOpenShare}>
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onToggleHideUI}>
                <EyeOff className="w-4 h-4 mr-2" />
                Hide UI
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Save Button */}
          <Button size="sm" onClick={onSave} disabled={saving} className="bg-primary hover:bg-primary/90">
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span className="hidden sm:inline ml-1.5">Save</span>
          </Button>
        </div>
      </div>
    </header>
  );
}