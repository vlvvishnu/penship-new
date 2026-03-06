import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { ProfileDropdown } from '@/app/components/ProfileDropdown';
import { PenshipIcon } from '@/app/components/PenshipIcon';
import { NewScriptButton } from '@/app/components/NewScriptButton';
import { Button } from '@/app/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/app/components/ui/dropdown-menu';
import {
  FileText,
  FileEdit,
  Loader2,
  Sun,
  Moon,
  MoreVertical,
  Trash2,
  Clock,
  Shield,
  ShieldCheck,
  RotateCcw
} from 'lucide-react';
import { SyncStatusIndicator } from '@/app/components/SyncStatusIndicator';
import * as idb from '@/lib/indexeddb';

type ScriptType = 'script' | 'super_doc';

interface Script {
  id: string;
  user_id: string;
  title: string;
  type: ScriptType;
  content: any[];
  word_count: number;
  page_count: number;
  created_at: string;
  updated_at: string;
  copyright_status: string | null;
  deleted_at: string | null;
}

interface ProfileInfo {
  profile_pic_url: string | null;
  pen_name: string | null;
}

export default function Dashboard() {
  const { user, session, loading: authLoading, refreshSession } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [scripts, setScripts] = useState<Script[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [profileInfo, setProfileInfo] = useState<ProfileInfo>({ profile_pic_url: null, pen_name: null });
  const [activeTab, setActiveTab] = useState<'files' | 'deleted'>('files');

  const fetchProfile = useCallback(async () => {
    if (!user) return;
    const fullName = user.user_metadata?.full_name;
    if (fullName) {
      setProfileInfo({
        profile_pic_url: null,
        pen_name: fullName
      });
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user && session) {
      fetchProfile();
    }
  }, [user, session, fetchProfile]);

  useEffect(() => {
    if (user) {
      loadScripts();
    }
  }, [user]);

  const loadScripts = async () => {
    setLoading(true);
    try {
      const localDrafts = await idb.getAllDrafts();
      const userLocalDrafts = localDrafts.filter(draft => draft.user_id === user?.id);
      setScripts(userLocalDrafts);

      if (user) {
        try {
          const { data, error } = await supabase
            .from('scripts')
            .select('*')
            .eq('user_id', user.id)
            .order('updated_at', { ascending: false });

          if (error) {
            console.warn('⚠️ Failed to load from Supabase:', error.message);
          } else if (data && data.length > 0) {
            const mergedScripts = data.map(cloudScript => ({
              id: cloudScript.id,
              user_id: cloudScript.user_id,
              title: cloudScript.title,
              type: cloudScript.type as ScriptType,
              content: cloudScript.content || [],
              word_count: cloudScript.word_count || 0,
              page_count: cloudScript.page_count || 0,
              created_at: cloudScript.created_at,
              updated_at: cloudScript.updated_at,
              copyright_status: cloudScript.copyright_status,
              deleted_at: cloudScript.deleted_at || null,
            }));

            setScripts(mergedScripts);

            for (const script of mergedScripts) {
              await idb.saveDraft(script);
            }

            for (const draft of localDrafts) {
              if (draft.user_id !== user.id) {
                await idb.deleteDraft(draft.id);
              }
            }
          }
        } catch (dbError) {
          console.warn('⚠️ Supabase unavailable, using local data only');
        }
      }
    } catch (error) {
      console.error('Failed to load scripts:', error);
      toast({
        title: 'Error',
        description: 'Failed to load scripts',
        variant: 'destructive'
      });
    }
    setLoading(false);
  };

  const createNewScript = async (type: ScriptType = 'script') => {
    if (!user) {
      toast({
        title: 'Authentication Required',
        description: 'Please sign in to create a script.',
        variant: 'destructive'
      });
      return;
    }

    setCreating(true);

    try {
      const scriptId = crypto.randomUUID();
      const now = new Date().toISOString();
      const isScript = type === 'script';

      const newScript: Script = {
        id: scriptId,
        user_id: user.id,
        title: isScript ? 'Untitled Script' : 'Untitled Document',
        type,
        content: [],
        word_count: 0,
        page_count: 0,
        created_at: now,
        updated_at: now,
        copyright_status: null,
        deleted_at: null,
      };

      await idb.saveDraft(newScript);

      try {
        const { error } = await supabase
          .from('scripts')
          .insert({
            id: scriptId,
            user_id: user.id,
            title: newScript.title,
            type: newScript.type,
            content: newScript.content,
            word_count: 0,
            page_count: 0,
            created_at: now,
            updated_at: now,
          });

        if (error) {
          console.warn('⚠️ Supabase sync failed:', error.message);
        }
      } catch (dbError) {
        console.warn('⚠️ Database unavailable:', dbError);
      }

      navigate(`/editor/${scriptId}`);
    } catch (error) {
      console.error('Failed to create script:', error);
      toast({
        title: 'Error',
        description: 'Failed to create document',
        variant: 'destructive'
      });
    }
    setCreating(false);
  };

  const deleteScript = async (id: string) => {
    try {
      const now = new Date().toISOString();
      const updatedScript = scripts.find(s => s.id === id);

      if (updatedScript) {
        const softDeleted = { ...updatedScript, deleted_at: now };
        await idb.saveDraft(softDeleted);

        try {
          await supabase.from('scripts').update({ deleted_at: now }).eq('id', id);
        } catch (dbError) {
          console.warn('⚠️ Supabase update failed:', dbError);
        }

        setScripts(prev => prev.map(s => s.id === id ? softDeleted : s));
        toast({ title: 'Moved to deleted files', description: 'Will be permanently deleted after 15 days' });
      }
    } catch (error) {
      console.error('Failed to delete script:', error);
      toast({ title: 'Error', description: 'Failed to delete script', variant: 'destructive' });
    }
  };

  const restoreScript = async (id: string) => {
    try {
      const updatedScript = scripts.find(s => s.id === id);

      if (updatedScript) {
        const restored = { ...updatedScript, deleted_at: null };
        await idb.saveDraft(restored);

        try {
          await supabase.from('scripts').update({ deleted_at: null }).eq('id', id);
        } catch (dbError) {
          console.warn('⚠️ Supabase update failed:', dbError);
        }

        setScripts(prev => prev.map(s => s.id === id ? restored : s));
        toast({ title: 'Script restored successfully' });
      }
    } catch (error) {
      console.error('Failed to restore script:', error);
      toast({ title: 'Error', description: 'Failed to restore script', variant: 'destructive' });
    }
  };

  const permanentlyDeleteScript = async (id: string) => {
    try {
      await idb.deleteDraft(id);

      try {
        await supabase.from('scripts').delete().eq('id', id);
      } catch (dbError) {
        console.warn('⚠️ Supabase delete failed:', dbError);
      }

      setScripts(prev => prev.filter(s => s.id !== id));
      toast({ title: 'Script permanently deleted' });
    } catch (error) {
      console.error('Failed to permanently delete script:', error);
      toast({ title: 'Error', description: 'Failed to delete script', variant: 'destructive' });
    }
  };

  const getDaysUntilDeletion = (deletedAt: string): number => {
    const deletedDate = new Date(deletedAt);
    const now = new Date();
    const diffInMs = now.getTime() - deletedDate.getTime();
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
    return Math.max(0, 15 - diffInDays);
  };

  const activeScripts = scripts.filter(s => !s.deleted_at);
  const deletedScripts = scripts.filter(s => s.deleted_at);

  useEffect(() => {
    const checkExpiredScripts = async () => {
      for (const script of deletedScripts) {
        if (script.deleted_at && getDaysUntilDeletion(script.deleted_at) === 0) {
          await permanentlyDeleteScript(script.id);
        }
      }
    };
    if (deletedScripts.length > 0) checkExpiredScripts();
  }, [deletedScripts.length]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

    if (diffInDays === 0) return 'Today';
    if (diffInDays === 1) return 'Yesterday';
    if (diffInDays < 7) return `${diffInDays} days ago`;

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <Link to="/dashboard" className="flex items-center gap-2">
              <PenshipIcon />
              <span className="text-xl font-bold font-['Kyiv_Type_Serif']">Penship</span>
            </Link>

            {/* ✅ Right side: sync status + theme toggle + profile */}
            <div className="flex items-center gap-1">
              <SyncStatusIndicator />
              <Button variant="ghost" size="icon" onClick={toggleTheme}>
                {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </Button>
              <ProfileDropdown
                avatarUrl={profileInfo.profile_pic_url}
                penName={profileInfo.pen_name}
                onProfileUpdate={fetchProfile}
              />
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold">Your Scripts</h1>
            <p className="text-muted-foreground mt-1">Create and manage your screenplays</p>
          </div>
          <NewScriptButton onCreate={createNewScript} creating={creating} />
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 border-b border-border">
          <button
            onClick={() => setActiveTab('files')}
            className={`px-4 py-2 text-sm font-medium transition-colors relative ${
              activeTab === 'files'
                ? 'text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Files
            {activeTab === 'files' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('deleted')}
            className={`px-4 py-2 text-sm font-medium transition-colors relative ${
              activeTab === 'deleted'
                ? 'text-foreground'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Deleted Files
            {deletedScripts.length > 0 && (
              <span className="ml-1.5 text-xs px-1.5 py-0.5 rounded-full bg-destructive/20 text-destructive">
                {deletedScripts.length}
              </span>
            )}
            {activeTab === 'deleted' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
            )}
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (activeTab === 'files' ? activeScripts : deletedScripts).length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                <FileText className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">
                {activeTab === 'files' ? 'No documents yet' : 'No deleted files'}
              </h3>
              <p className="text-muted-foreground text-center mb-6 max-w-sm">
                {activeTab === 'files'
                  ? 'Create your first screenplay or document and start writing.'
                  : 'Files you delete will appear here for 15 days before being permanently removed.'}
              </p>
              {activeTab === 'files' && (
                <NewScriptButton onCreate={createNewScript} creating={creating} />
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(activeTab === 'files' ? activeScripts : deletedScripts).map((script) => (
              <Card key={script.id} className="group cursor-pointer hover:border-primary/50 dark:border-white/20 transition-colors">
                <Link
                  to={activeTab === 'files' ? `/editor/${script.id}` : '#'}
                  onClick={activeTab === 'deleted' ? (e) => e.preventDefault() : undefined}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2 min-w-0">
                        {script.type === 'super_doc' ? (
                          <FileEdit className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                        ) : (
                          <FileText className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                        )}
                        <CardTitle className="text-base line-clamp-1">{script.title}</CardTitle>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild onClick={(e) => e.preventDefault()}>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="opacity-0 group-hover:opacity-100 -mt-1 -mr-2 h-8 w-8 flex-shrink-0"
                          >
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {activeTab === 'files' ? (
                            <DropdownMenuItem
                              className="text-destructive focus:text-destructive"
                              onClick={(e) => {
                                e.preventDefault();
                                deleteScript(script.id);
                              }}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          ) : (
                            <>
                              <DropdownMenuItem
                                className="text-primary focus:text-primary"
                                onClick={(e) => {
                                  e.preventDefault();
                                  restoreScript(script.id);
                                }}
                              >
                                <RotateCcw className="w-4 h-4 mr-2" />
                                Restore
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-destructive focus:text-destructive"
                                onClick={(e) => {
                                  e.preventDefault();
                                  permanentlyDeleteScript(script.id);
                                }}
                              >
                                <Trash2 className="w-4 h-4 mr-2" />
                                Permanently Delete
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </CardHeader>

                  <CardContent>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span className="text-xs px-2 py-0.5 bg-muted rounded flex-shrink-0">
                        {script.type === 'super_doc' ? 'Doc' : 'Script'}
                      </span>
                      <span>{script.word_count} words</span>
                      <span>·</span>
                      <span>{script.page_count} pages</span>
                    </div>

                    <div className="flex items-center justify-between mt-3">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="w-3 h-3" />
                        <span>{formatDate(script.updated_at)}</span>
                      </div>

                      {activeTab === 'deleted' && script.deleted_at && (
                        <div className="text-xs text-destructive font-medium">
                          {getDaysUntilDeletion(script.deleted_at)} days left
                        </div>
                      )}

                      {script.copyright_status && activeTab === 'files' && (
                        <div className={`flex items-center gap-1 text-xs ${
                          script.copyright_status === 'protected'
                            ? 'text-green-600'
                            : 'text-amber-600'
                        }`}>
                          {script.copyright_status === 'protected' ? (
                            <ShieldCheck className="w-3 h-3" />
                          ) : (
                            <Shield className="w-3 h-3" />
                          )}
                          <span>
                            {script.copyright_status === 'protected' ? 'Protected' : 'Pending'}
                          </span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Link>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}