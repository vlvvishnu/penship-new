import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  needsPasswordChange: boolean;
  clearPasswordChangeFlag: () => void;
  signUp: (
    email: string,
    password: string,
    fullName?: string
  ) => Promise<{ error: Error | null }>;
  signIn: (
    email: string,
    password: string
  ) => Promise<{ error: Error | null; needsPasswordChange?: boolean }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: Error | null }>;
  refreshSession: () => Promise<Session | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [needsPasswordChange, setNeedsPasswordChange] = useState(false);
  const { toast } = useToast();

  // ---------------------------
  // INIT AUTH STATE
  // ---------------------------
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setUser(data.session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  // ---------------------------
  // SIGN UP (DIRECT SUPABASE)
  // ---------------------------
  const signUp = async (
    email: string,
    password: string,
    fullName?: string
  ) => {
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });

      if (error) {
        return { error };
      }

      toast({
        title: "You're in! Almost there 🚀",
        description: "Your Penship account is ready. Just confirm the email we sent you and start writing ✍️",
      });

      return { error: null };
    } catch (error) {
      console.error("Sign up error:", error);
      return { error: error as Error };
    }
  };

  // ---------------------------
  // SIGN IN
  // ---------------------------
  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { error, needsPasswordChange: false };
    }

    const hasTempPassword =
      data.user?.user_metadata?.temp_password_set === true;

    if (hasTempPassword) {
      setNeedsPasswordChange(true);
      toast({
        title: "Welcome back!",
        description:
          "You're using a temporary password. Please change it in your Profile settings.",
        duration: 8000,
      });
    } else {
      toast({
        title: "Welcome back!",
        description: "Ready to continue your story?",
      });
    }

    return { error: null, needsPasswordChange: hasTempPassword };
  };

  // ---------------------------
  // CLEAR TEMP PASSWORD FLAG
  // ---------------------------
  const clearPasswordChangeFlag = async () => {
    setNeedsPasswordChange(false);

    if (user) {
      await supabase.auth.updateUser({
        data: { temp_password_set: false },
      });
    }
  };

  // ---------------------------
  // SIGN OUT WITH SYNC CHECK
  // ---------------------------
  const signOut = async () => {
    // Check if user has internet connection
    if (!navigator.onLine) {
      const confirmed = window.confirm(
        "You're offline. Signing out now may result in unsaved changes being lost. " +
        "Connect to internet first or continue anyway?"
      );
      if (!confirmed) return; // ✅ STOP HERE if cancelled
    }

    // Try to sync before logout (give it 2 seconds max)
    try {
      await Promise.race([
        supabase.from('scripts').select('id').limit(1),
        new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 2000))
      ]);
    } catch {
      // Sync failed or timeout - warn user
      const confirmed = window.confirm(
        "Unable to verify all files are synced. Continue signing out? " +
        "Unsynced changes may be lost."
      );
      if (!confirmed) return; // ✅ STOP HERE if cancelled
    }

    // ✅ Only proceed with signout if user didn't cancel
    try {
      await supabase.auth.signOut();
      
      // 🔥 HARD RESET – prevents cross-account data leak
      localStorage.clear();
      sessionStorage.clear();

      // 🔥 CRITICAL: Clear IndexedDB to prevent User A → User B data leak
      if ('indexedDB' in window) {
        try {
          const dbs = await window.indexedDB.databases?.();
          if (dbs) {
            for (const db of dbs) {
              if (db.name) window.indexedDB.deleteDatabase(db.name);
            }
          }
        } catch (err) {
          console.warn('Could not clear IndexedDB:', err);
        }
      }

      toast({
        title: "Signed out",
        description: "See you next time!",
      });

      // force full reload into clean state
      window.location.href = "/auth";
    } catch (error) {
      console.error('Sign out error:', error);
      toast({
        title: "Error",
        description: "Failed to sign out. Please try again.",
        variant: "destructive",
      });
    }
  };

 // --------------------------------------
// RESET PASSWORD (TEMP PASSWORD SYSTEM)
// --------------------------------------
const resetPassword = async (email: string) => {
  try {
    const API_BASE =
      "https://enwtupzpimqjlqmpoglf.supabase.co/functions/v1";

    const url = `${API_BASE}/server/reset-password`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    });

    // Always show success message regardless of response
    // (for security - don't reveal if email exists)
    if (response.ok || response.status === 400) {
      toast({
        title: "Check your email",
        description: "If the email exists, a temporary password has been sent.",
        duration: 8000,
      });
      return { error: null };
    }

    // Only throw error for server errors (500+)
    throw new Error('Server error. Please try again later.');

  } catch (err: any) {
    console.error("Password reset error:", err);
    
    // Don't show technical error to user
    toast({
      title: "Request sent",
      description: "If the email exists, a temporary password will be sent.",
      duration: 8000,
    });
    
    // Return success anyway (for security)
    return { error: null };
  }
};



  // ---------------------------
  // REFRESH SESSION
  // ---------------------------
  const refreshSession = async (): Promise<Session | null> => {
    try {
      const { data, error } = await supabase.auth.refreshSession();

      if (error) {
        console.error("Session refresh failed:", error);
        return null;
      }

      setSession(data.session);
      setUser(data.session?.user ?? null);
      return data.session;
    } catch (error) {
      console.error("Session refresh exception:", error);
      return null;
    }
  };

  const value: AuthContextType = {
    user,
    session,
    loading,
    needsPasswordChange,
    clearPasswordChangeFlag,
    signUp,
    signIn,
    signOut,
    resetPassword,
    refreshSession,
  };

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}