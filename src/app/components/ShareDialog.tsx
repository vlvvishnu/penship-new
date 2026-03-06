import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { useToast } from '@/hooks/use-toast';
import { Share2, Copy, Check, XCircle, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

interface ShareDialogProps {
  open: boolean;
  onClose: () => void;
  scriptId: string;
  scriptTitle: string;
  scriptData?: {
    title: string;
    type: string;
    content: any[];
    word_count: number;
    page_count: number;
    language?: string;
    metadata?: any;
  };
}

export function ShareDialog({ open, onClose, scriptId, scriptTitle, scriptData }: ShareDialogProps) {
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shareToken, setShareToken] = useState<string | null>(null);
  const [isShared, setIsShared] = useState(false);
  const { toast } = useToast();
  const { session, user } = useAuth();

  useEffect(() => {
    if (open) {
      checkShareStatus();
    }
  }, [open, scriptId]);

  const checkShareStatus = async () => {
    if (!user) {
      console.log('⚠️ ShareDialog: No user available, skipping share status check');
      return;
    }

    console.log('🔍 ShareDialog: Checking share status for script:', scriptId);
    setLoading(true);
    try {
      // Direct database query - no JWT token expiration issues!
      const { data, error } = await supabase
        .from('scripts')
        .select('share_id, sharing_public')
        .eq('id', scriptId)
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) {
        console.warn('⚠️ ShareDialog: Error checking share status:', error.message);
        // Script might not exist in cloud yet (only local) - that's OK
        setShareToken(null);
        setIsShared(false);
        return;
      }

      console.log('✅ ShareDialog: Share status:', { 
        share_id: data?.share_id, 
        sharing_public: data?.sharing_public 
      });
      setShareToken(data?.share_id || null);
      setIsShared(data?.sharing_public || false);
    } catch (error) {
      console.error('❌ ShareDialog: Exception checking share status:', error);
      // Don't show error to user - just assume script isn't shared yet
      setShareToken(null);
      setIsShared(false);
    } finally {
      setLoading(false);
    }
  };

  const generateShareLink = async () => {
    if (!user?.id) {
      console.error('❌ ShareDialog: No user session available');
      toast({
        title: 'Error',
        description: 'You must be signed in to share scripts',
        variant: 'destructive',
      });
      return;
    }

    console.log('🔗 ShareDialog: Generating share link for script:', scriptId);
    setLoading(true);
    try {
      // Generate a unique share token
      const shareId = `share_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      console.log('🎫 ShareDialog: Generated share ID:', shareId);

      // Step 1: Ensure script exists in Supabase database
      if (scriptData) {
        console.log('📤 ShareDialog: Saving script to database...');
        
        const { error: saveError } = await supabase
          .from('scripts')
          .upsert({
            id: scriptId,
            user_id: user.id,
            title: scriptData.title,
            type: scriptData.type,
            content: scriptData.content,
            word_count: scriptData.word_count,
            page_count: scriptData.page_count,
            updated_at: new Date().toISOString(),
          });

        if (saveError) {
          console.error('❌ ShareDialog: Failed to save script:', saveError.message);
          throw new Error(`Failed to save script: ${saveError.message}`);
        }
        console.log('✅ ShareDialog: Script saved to database');
      }

      // Step 2: Enable sharing with the share ID - direct database update!
      console.log('🔓 ShareDialog: Enabling sharing in database...');
      const { error: shareError } = await supabase
        .from('scripts')
        .update({
          share_id: shareId,
          sharing_public: true,
          updated_at: new Date().toISOString(),
        })
        .eq('id', scriptId)
        .eq('user_id', user.id);

      if (shareError) {
        console.error('❌ ShareDialog: Failed to enable sharing:', shareError.message);
        throw new Error(`Failed to enable sharing: ${shareError.message}`);
      }

      console.log('✅ ShareDialog: Share link created:', shareId);
      setShareToken(shareId);
      setIsShared(true);
      
      toast({
        title: 'Share link generated',
        description: 'Your script is now shareable',
      });
    } catch (error) {
      console.error('❌ ShareDialog: Exception during share link generation:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to generate share link',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const revokeShareLink = async () => {
    if (!user) return;

    console.log('🔒 ShareDialog: Revoking share link for script:', scriptId);
    setLoading(true);
    try {
      // Direct database update - disable sharing!
      const { error } = await supabase
        .from('scripts')
        .update({
          sharing_public: false,
          updated_at: new Date().toISOString(),
        })
        .eq('id', scriptId)
        .eq('user_id', user.id);

      if (error) {
        console.error('❌ ShareDialog: Failed to revoke share:', error.message);
        throw new Error(`Failed to revoke share link: ${error.message}`);
      }

      console.log('✅ ShareDialog: Share link revoked');
      setShareToken(null);
      setIsShared(false);
      
      toast({
        title: 'Share link revoked',
        description: 'Your script is no longer public',
      });
    } catch (error) {
      console.error('❌ ShareDialog: Exception revoking share link:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to revoke share link',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async () => {
    if (!shareToken) return;
    const shareUrl = `${window.location.origin}/shared/${shareToken}`;
    
    try {
      // Method 1: Try modern Clipboard API with better error handling
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(shareUrl);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
          toast({
            title: 'Copied!',
            description: 'Share link copied to clipboard',
          });
          return;
        } catch (clipboardError) {
          // Clipboard API blocked, try fallback
        }
      }
      
      // Method 2: Legacy execCommand fallback
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.style.position = 'absolute';
      textarea.style.left = '-9999px';
      textarea.style.top = '0';
      textarea.setAttribute('readonly', '');
      document.body.appendChild(textarea);
      
      // iOS specific handling
      const isiOS = navigator.userAgent.match(/ipad|iphone/i);
      if (isiOS) {
        const range = document.createRange();
        range.selectNodeContents(textarea);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
        textarea.setSelectionRange(0, 999999);
      } else {
        textarea.select();
      }
      
      const successful = document.execCommand('copy');
      document.body.removeChild(textarea);
      
      if (successful) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
        toast({
          title: 'Copied!',
          description: 'Share link copied to clipboard',
        });
      } else {
        throw new Error('Copy command was unsuccessful');
      }
    } catch (err) {
      console.error('All copy methods failed:', err);
      // Instead of showing error, select the input field for manual copy
      const inputElement = document.getElementById('shareUrl') as HTMLInputElement;
      if (inputElement) {
        inputElement.select();
        inputElement.focus();
        toast({
          title: 'Ready to copy',
          description: 'Link selected - press Ctrl+C (or Cmd+C) to copy',
        });
      } else {
        toast({
          title: 'Copy not available',
          description: 'Please manually select and copy the link',
          variant: 'destructive',
        });
      }
    }
  };

  const shareUrl = shareToken ? `${window.location.origin}/shared/${shareToken}` : '';

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Share2 className="w-6 h-6 text-primary" />
            </div>
            <div>
              <DialogTitle>Share "{scriptTitle}"</DialogTitle>
              <DialogDescription>
                Generate a public link to share your script
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          {!isShared ? (
            <div className="text-center py-6">
              <p className="text-muted-foreground mb-4">
                Generate a shareable link for this script. Anyone with the link will be able to view your script.
              </p>
              <Button onClick={generateShareLink} disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Share2 className="w-4 h-4 mr-2" />
                    Generate Share Link
                  </>
                )}
              </Button>
            </div>
          ) : (
            <>
              <div>
                <Label htmlFor="shareUrl">Share Link</Label>
                <div className="flex gap-2 mt-1">
                  <Input
                    id="shareUrl"
                    value={shareUrl}
                    readOnly
                    className="flex-1 font-mono text-sm"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={copyToClipboard}
                  >
                    {copied ? (
                      <Check className="w-4 h-4 text-green-500" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Anyone with this link can view your script (read-only)
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 pb-2 border-t">
                <div className="space-y-0.5">
                  <Label>Public Access</Label>
                  <p className="text-xs text-muted-foreground">
                    {isShared ? 'Anyone with the link can view' : 'Link is disabled'}
                  </p>
                </div>
                <Switch
                  checked={isShared}
                  onCheckedChange={(checked) => {
                    if (!checked) {
                      revokeShareLink();
                    } else {
                      // Re-enable sharing with existing token
                      generateShareLink();
                    }
                  }}
                  disabled={loading}
                />
              </div>

              <div className="bg-muted/50 border border-border rounded-lg p-3 text-xs text-muted-foreground">
                <p className="flex items-start gap-2">
                  <span className="text-primary mt-0.5">ℹ️</span>
                  <span>
                    Turning off public access will immediately revoke the link. 
                    Anyone trying to view it will see "Script Not Available".
                  </span>
                </p>
              </div>

              <Button
                variant="outline"
                className="w-full"
                onClick={revokeShareLink}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Revoking...
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4 mr-2" />
                    Revoke Share Link Permanently
                  </>
                )}
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}