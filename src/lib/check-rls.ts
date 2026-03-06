/**
 * Check if Row Level Security (RLS) is enabled on Supabase tables
 * This helps verify that the database is properly secured
 */

import { supabase } from '@/integrations/supabase/client';
import { generateUUID } from '@/lib/uuid';

export async function checkRLSStatus(): Promise<{
  isSecure: boolean;
  message: string;
  details?: string;
}> {
  try {
    // Try to create a test script with a fake user_id
    // If RLS is enabled, this should FAIL
    // If RLS is disabled, this would SUCCEED (bad!)
    
    const fakeUserId = '00000000-0000-0000-0000-000000000000';
    const testScriptId = crypto.randomUUID();
    
    const { error } = await supabase
      .from('scripts')
      .insert({
        id: testScriptId,
        user_id: fakeUserId, // Trying to create with different user_id
        title: 'RLS Test Script',
        type: 'script',
        content: [],
        word_count: 0,
        page_count: 0,
      });

    if (error) {
      // Error is GOOD - means RLS is blocking unauthorized access
      if (error.message.includes('row-level security') || 
          error.message.includes('policy') ||
          error.code === '42501') {
        return {
          isSecure: true,
          message: '✅ RLS is ENABLED - Your data is secure!',
        };
      }
      
      // Different error
      return {
        isSecure: false,
        message: '⚠️ Cannot verify RLS status',
        details: error.message,
      };
    }

    // No error means the insert succeeded - RLS is NOT enabled!
    // Clean up the test script
    await supabase.from('scripts').delete().eq('id', testScriptId);
    
    return {
      isSecure: false,
      message: '🚨 RLS is DISABLED - Your data is NOT secure!',
      details: 'Please enable Row Level Security immediately. See /RLS_QUICK_SETUP.md',
    };
  } catch (error: any) {
    return {
      isSecure: false,
      message: '⚠️ Cannot verify RLS status',
      details: error.message,
    };
  }
}

export async function quickRLSCheck(): Promise<boolean> {
  const result = await checkRLSStatus();
  return result.isSecure;
}
