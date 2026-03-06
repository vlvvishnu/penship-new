import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface UseSignedUrlOptions {
  bucket: string;
  path: string;
}

interface UseSignedUrlResult {
  signedUrl: string | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

/**
 * Hook to get a signed URL for secure file access
 * Uses the get-signed-url edge function for secure URL generation
 */
export function useSignedUrl({ bucket, path }: UseSignedUrlOptions): UseSignedUrlResult {
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!bucket || !path) {
      setError('Bucket and path are required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { data, error: invokeError } = await supabase.functions.invoke('get-signed-url', {
        body: { bucket, path }
      });

      if (invokeError) {
        console.error('Error getting signed URL:', invokeError);
        setError('Failed to get file URL');
        setSignedUrl(null);
        return;
      }

      if (data?.error) {
        setError(data.error);
        setSignedUrl(null);
        return;
      }

      setSignedUrl(data.signedUrl);
    } catch (err) {
      console.error('Unexpected error getting signed URL:', err);
      setError('Unexpected error');
      setSignedUrl(null);
    } finally {
      setLoading(false);
    }
  }, [bucket, path]);

  return { signedUrl, loading, error, refresh };
}

/**
 * Get a signed URL for a file - one-time fetch
 */
export async function getSignedUrl(bucket: string, path: string): Promise<string | null> {
  try {
    const { data, error } = await supabase.functions.invoke('get-signed-url', {
      body: { bucket, path }
    });

    if (error || data?.error) {
      console.error('Error getting signed URL:', error || data?.error);
      return null;
    }

    return data.signedUrl;
  } catch (err) {
    console.error('Unexpected error getting signed URL:', err);
    return null;
  }
}
