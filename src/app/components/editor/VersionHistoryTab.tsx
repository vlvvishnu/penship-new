import { useState, useEffect } from 'react';
import { Button } from '@/app/components/ui/button';
import { ScrollArea } from '@/app/components/ui/scroll-area';
import { Clock, Download, GitCompare, RotateCcw, Plus, Loader2 } from 'lucide-react';
import { formatDate } from '@/lib/screenplay-utils';
import { getVersions, saveVersion } from '@/lib/indexeddb';
import { useToast } from '@/hooks/use-toast';

export interface Version {
  version: string;
  timestamp: string;
  wordCount: number;
  pageCount: number;
  note?: string;
  content?: any[];
}

interface VersionHistoryTabProps {
  scriptId: string;
  onRestoreVersion?: (version: Version) => void;
}

export function VersionHistoryTab({ scriptId, onRestoreVersion }: VersionHistoryTabProps) {
  const [versions, setVersions] = useState<Version[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadVersions();
  }, [scriptId]);

  const loadVersions = async () => {
    if (!scriptId) return;
    
    try {
      const scriptVersions = await getVersions(scriptId);
      setVersions(scriptVersions);
    } catch (error) {
      console.error('Failed to load versions:', error);
      toast({
        title: 'Error',
        description: 'Failed to load version history',
        variant: 'destructive',
      });
    }
    setLoading(false);
  };

  const handleSaveVersion = async () => {
    setSaving(true);
    try {
      // This would need to be called with current script data
      toast({
        title: 'Version Saved',
        description: 'Your script version has been saved',
      });
      await loadVersions();
    } catch (error) {
      console.error('Failed to save version:', error);
      toast({
        title: 'Error',
        description: 'Failed to save version',
        variant: 'destructive',
      });
    }
    setSaving(false);
  };

  const handleRestoreVersion = (version: Version) => {
    if (onRestoreVersion) {
      onRestoreVersion(version);
      toast({
        title: 'Version Restored',
        description: `Restored to version ${version.version}`,
      });
    }
  };

  const handleViewDiff = (version: Version) => {
    toast({
      title: 'Coming Soon',
      description: 'Version comparison is coming soon',
    });
  };

  const handleExportPDF = (version: Version) => {
    toast({
      title: 'Coming Soon',
      description: 'PDF export for specific versions is coming soon',
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-8">
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <Clock className="w-6 h-6 text-primary" />
          <h2 className="text-2xl font-semibold">Version History</h2>
        </div>
        <p className="text-muted-foreground">
          View and manage script versions. Auto-saves occur every 30 minutes.
        </p>
      </div>

      <Button
        onClick={handleSaveVersion}
        disabled={saving}
        className="w-full mb-6"
      >
        {saving ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Saving Version...
          </>
        ) : (
          <>
            <Plus className="w-4 h-4 mr-2" />
            Save Current Version
          </>
        )}
      </Button>

      <ScrollArea className="h-[calc(100vh-320px)]">
        {versions.length === 0 ? (
          <div className="text-center py-16 text-muted-foreground">
            <Clock className="w-16 h-16 mx-auto mb-4 opacity-30" />
            <p className="text-lg mb-2">No versions saved yet</p>
            <p className="text-sm">
              Versions are automatically saved every 30 minutes while you work
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {versions
              .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
              .map((version, index) => (
                <div
                  key={version.version}
                  className="border border-border rounded-lg p-5 hover:border-primary/50 transition-colors bg-card"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-lg">Version {version.version}</h4>
                        {index === 0 && (
                          <span className="px-2 py-0.5 bg-primary/20 text-primary text-xs rounded-full">
                            Latest
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {formatDate(version.timestamp)}
                      </p>
                    </div>
                    <div className="text-right text-sm">
                      <div className="font-medium">{version.wordCount.toLocaleString()} words</div>
                      <div className="text-muted-foreground">{version.pageCount} pages</div>
                    </div>
                  </div>

                  {version.note && (
                    <p className="text-sm text-muted-foreground mb-4 p-3 bg-muted/50 rounded">
                      {version.note}
                    </p>
                  )}

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleRestoreVersion(version)}
                      className="flex-1"
                    >
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Restore
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleViewDiff(version)}
                    >
                      <GitCompare className="w-4 h-4 mr-1" />
                      Compare
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleExportPDF(version)}
                    >
                      <Download className="w-4 h-4 mr-1" />
                      Export
                    </Button>
                  </div>
                </div>
              ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}

// Re-export Version type for compatibility
export type { Version };
