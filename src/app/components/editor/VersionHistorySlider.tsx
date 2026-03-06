import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/app/components/ui/sheet';
import { Button } from '@/app/components/ui/button';
import { ScrollArea } from '@/app/components/ui/scroll-area';
import { Clock, Download, GitCompare, RotateCcw, Plus, Loader2 } from 'lucide-react';
import { formatDate } from '@/lib/screenplay-utils';

export interface Version {
  version: string;
  timestamp: string;
  wordCount: number;
  pageCount: number;
  note?: string;
}

interface VersionHistorySliderProps {
  open: boolean;
  onClose: () => void;
  versions: Version[];
  onSaveVersion: () => void;
  onRestoreVersion: (version: Version) => void;
  onViewDiff: (version: Version) => void;
  onExportVersionPDF: (version: Version) => void;
  saving: boolean;
}

export function VersionHistorySlider({
  open,
  onClose,
  versions,
  onSaveVersion,
  onRestoreVersion,
  onViewDiff,
  onExportVersionPDF,
  saving,
}: VersionHistorySliderProps) {
  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent side="right" className="w-[400px] sm:w-[540px]">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Version History
          </SheetTitle>
          <SheetDescription>
            View and manage script versions
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6">
          <Button
            onClick={onSaveVersion}
            disabled={saving}
            className="w-full mb-6"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 mr-2" />
                Save Current Version
              </>
            )}
          </Button>

          <ScrollArea className="h-[calc(100vh-200px)]">
            {versions.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>No versions saved yet</p>
                <p className="text-sm mt-2">
                  Versions are auto-saved every 30 minutes
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {versions
                  .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
                  .map((version) => (
                    <div
                      key={version.version}
                      className="border border-border rounded-lg p-4 hover:border-primary/50 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-semibold">v{version.version}</h4>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(version.timestamp)}
                          </p>
                        </div>
                        <div className="text-right text-xs text-muted-foreground">
                          <div>{version.wordCount.toLocaleString()} words</div>
                          <div>{version.pageCount} pages</div>
                        </div>
                      </div>

                      {version.note && (
                        <p className="text-sm text-muted-foreground mb-3">
                          {version.note}
                        </p>
                      )}

                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onRestoreVersion(version)}
                          className="flex-1"
                        >
                          <RotateCcw className="w-3 h-3 mr-1" />
                          Restore
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onViewDiff(version)}
                        >
                          <GitCompare className="w-3 h-3" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onExportVersionPDF(version)}
                        >
                          <Download className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </ScrollArea>
        </div>
      </SheetContent>
    </Sheet>
  );
}
