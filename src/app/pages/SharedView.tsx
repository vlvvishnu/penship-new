import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { Button } from '@/app/components/ui/button';
import { MultiPagePaperEditor } from '@/app/components/editor/MultiPagePaperEditor';
import { Loader2, ArrowLeft, Eye, FileText, Clock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import type { ScriptElement } from '@/types/screenplay';

interface SharedScript {
  id: string;
  title: string;
  content: ScriptElement[];
  type: 'script' | 'super_doc';
  word_count: number;
  page_count: number;
  created_at: string;
  updated_at: string;
  language?: string;
  title_page?: any;
  metadata?: {
    font?: string;
    fontSize?: number;
  };
}

export default function SharedView() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [script, setScript] = useState<SharedScript | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (token) {
      fetchSharedScript();
    }
  }, [token]);

  const fetchSharedScript = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('🔍 SharedView: Fetching shared script with token:', token);

      // Direct database query - no authentication needed!
      // This is safe because we're only accessing publicly shared scripts
      const { data, error: queryError } = await supabase
        .from('scripts')
        .select('*')
        .eq('share_id', token)
        .eq('sharing_public', true)
        .maybeSingle();

      console.log('📊 SharedView: Query result:', { 
        hasData: !!data, 
        error: queryError?.message,
        errorCode: queryError?.code,
        errorDetails: queryError?.details 
      });

      if (queryError) {
        console.error('❌ SharedView: Database error:', queryError);
        
        // Check if it's an RLS policy error
        if (queryError.code === '42501' || queryError.message?.includes('policy')) {
          console.error('🚨 RLS POLICY ERROR: Anonymous users cannot read shared scripts!');
          console.error('📝 Run this SQL in your Supabase SQL Editor:');
          console.error(`
-- Enable anonymous access to publicly shared scripts
DROP POLICY IF EXISTS "Enable read access for publicly shared scripts" ON scripts;
CREATE POLICY "Enable read access for publicly shared scripts"
ON scripts FOR SELECT
USING (sharing_public = true);
          `);
        }
        
        setError('Failed to load the shared script. Please check the database policies.');
        return;
      }

      if (!data) {
        console.log('⚠️ SharedView: No script found with token:', token);
        console.log('⚠️ This could mean: 1) Link never existed, 2) Sharing was disabled, 3) Script was deleted');
        setError('This share link is not available. It may have been removed or disabled by the owner.');
        return;
      }

      console.log('✅ SharedView: Script loaded successfully:', data.title);
      setScript(data);
    } catch (err) {
      console.error('❌ SharedView: Exception fetching shared script:', err);
      setError('An error occurred while loading the script.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading shared script...</p>
        </div>
      </div>
    );
  }

  if (error || !script) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="max-w-md w-full mx-4 text-center space-y-6">
          <div className="mx-auto h-16 w-16 rounded-full bg-destructive/10 flex items-center justify-center">
            <FileText className="w-8 h-8 text-destructive" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold">Script Not Available</h1>
            <p className="text-muted-foreground">{error || 'The script could not be found.'}</p>
          </div>
          <Button onClick={() => navigate('/')} variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go to Home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b border-border">
        <div className="h-14 flex items-center justify-between px-4 md:px-6">
          {/* Left: Back Button + Title + Badge */}
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate('/')}
              className="h-9 w-9 shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            
            <div className="flex items-center gap-2 min-w-0">
              <h1 className="font-semibold text-base truncate">{script.title}</h1>
              <span className="px-2 py-1 bg-primary/10 text-primary text-xs rounded border border-primary/20 whitespace-nowrap flex items-center gap-1.5">
                <Eye className="w-3 h-3" />
                View Only
              </span>
            </div>
          </div>

          {/* Right: Stats */}
          <div className="hidden md:flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <FileText className="w-4 h-4" />
              <span>{script.word_count} words</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span>•</span>
              <span>{script.page_count} {script.page_count === 1 ? 'page' : 'pages'}</span>
            </div>
          </div>
        </div>

        {/* Mobile Stats Bar */}
        <div className="md:hidden px-4 pb-2 flex items-center gap-3 text-xs text-muted-foreground border-t border-border/50 pt-2">
          <div className="flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5" />
            <span>{script.word_count} words</span>
          </div>
          <span>•</span>
          <div className="flex items-center gap-1.5">
            <span>{script.page_count} {script.page_count === 1 ? 'page' : 'pages'}</span>
          </div>
          <span>•</span>
          <div className="flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>Last updated {new Date(script.updated_at).toLocaleDateString()}</span>
          </div>
        </div>
      </header>

      {/* Script Content */}
      <div className="flex-1 overflow-auto">
        {script.type === 'script' && script.content ? (
          <MultiPagePaperEditor
            elements={script.content}
            font="Courier Prime"
            fontSize={12}
            onAddElement={() => {}}
            onUpdateElement={() => {}}
            onDeleteElement={() => {}}
            onChangeElementType={() => {}}
            onKeyDown={() => {}}
            onElementFocus={() => {}}
            language="en"
            inputMode="native"
            colorMode="colored"
            readOnly={true}
          />
        ) : (
          <div className="max-w-4xl mx-auto p-8">
            <div 
              className="prose prose-slate dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: script.content[0]?.content || '' }}
            />
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-border bg-card">
        <div className="px-4 py-3 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <span>Shared via</span>
          <span className="font-semibold text-[#f4a825]">Penship</span>
          <span>•</span>
          <Button 
            variant="link" 
            size="sm" 
            className="h-auto p-0 text-xs text-primary hover:text-primary/80"
            onClick={() => navigate('/')}
          >
            Create your own screenplay
          </Button>
        </div>
      </footer>
    </div>
  );
}