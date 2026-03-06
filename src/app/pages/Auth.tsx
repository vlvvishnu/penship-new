import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/app/components/ui/dialog';
import { ArrowLeft, Loader2, KeyRound, Mail, CheckCircle2, ExternalLink } from 'lucide-react';
import { PenshipIcon } from '@/app/components/PenshipIcon';
import { useToast } from '@/hooks/use-toast';
import { z } from 'zod';

const emailSchema = z.string().email('Please enter a valid email');
const passwordSchema = z.string().min(6, 'Password must be at least 6 characters');

type AuthMode = 'signin' | 'signup' | 'forgot';

export default function Auth() {
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState<AuthMode>(() => {
    const m = searchParams.get('mode');
    return m === 'signup' ? 'signup' : m === 'forgot' ? 'forgot' : 'signin';
  });
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPasswordChangeModal, setShowPasswordChangeModal] = useState(false);
  const [signupSuccess, setSignupSuccess] = useState(false);
  const [signupEmail, setSignupEmail] = useState('');
  const [resending, setResending] = useState(false);
  
  const { signIn, signUp, resetPassword, user, needsPasswordChange } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      if (needsPasswordChange) {
        setShowPasswordChangeModal(true);
      } else {
        navigate('/dashboard');
      }
    }
  }, [user, navigate, needsPasswordChange]);

  const validateForm = () => {
    try {
      emailSchema.parse(email);
      if (mode !== 'forgot') {
        passwordSchema.parse(password);
      }
      if (mode === 'signup' && password !== confirmPassword) {
        setError('Passwords do not match');
        return false;
      }
      return true;
    } catch (err) {
      if (err instanceof z.ZodError) {
        setError(err.errors[0].message);
      }
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!validateForm()) return;
    
    setLoading(true);
    
    try {
      if (mode === 'signin') {
        const { error } = await signIn(email, password);
        if (error) throw error;
      } else if (mode === 'signup') {
        const { error } = await signUp(email, password, fullName);
        if (error) {
          // Check if user already exists but hasn't verified
          if (error.message?.includes('already registered') || 
              error.message?.includes('already been registered') ||
              error.message?.includes('User already registered')) {
            // Show them the verification screen instead of error
            console.log('User exists but not verified, showing verification screen');
            setSignupEmail(email);
            setSignupSuccess(true);
            return; // Don't throw error
          }
          throw error;
        }
        // Show success state
        console.log('Signup successful, showing verification screen');
        setSignupEmail(email);
        setSignupSuccess(true);
      } else {
        const { error } = await resetPassword(email);
        if (error) throw error;
        setMode('signin');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleGoToSignIn = () => {
    setSignupSuccess(false);
    setSignupEmail('');
    setMode('signin');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setFullName('');
  };

  const handleResendEmail = async () => {
    setResending(true);
    try {
      const { error } = await signUp(signupEmail, '', ''); // Supabase resends if user exists
      if (!error) {
        toast({ 
          title: 'Email sent!', 
          description: 'Check your inbox for the verification link.' 
        });
      }
    } catch (err) {
      // Ignore errors - most likely "user already exists" which is expected
      toast({ 
        title: 'Email sent!', 
        description: 'Check your inbox for the verification link.' 
      });
    } finally {
      setResending(false);
    }
  };

  const handleOpenGmail = () => {
    window.open('https://mail.google.com', '_blank');
  };

  const titles = {
    signin: 'Welcome back',
    signup: 'Create your account',
    forgot: 'Reset your password',
  };

  const descriptions = {
    signin: 'Sign in to continue writing your story',
    signup: 'Start your screenwriting journey',
    forgot: 'We\'ll send you a temporary password',
  };

  const handleContinueToDashboard = () => {
    setShowPasswordChangeModal(false);
    navigate('/dashboard');
  };

  const handleGoToProfile = () => {
    setShowPasswordChangeModal(false);
    navigate('/profile');
  };

  return (
    <>
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-background to-background" />
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />

        <div className="relative w-full max-w-md animate-scale-in">
          <Link to="/" className="flex items-center justify-center gap-2 mb-8 group">
            <PenshipIcon size={40} className="shadow-lg group-hover:scale-105 transition-transform" />
            <span className="text-2xl font-bold tracking-tight font-['Kyiv_Type_Serif']">Penship</span>
          </Link>

          <Card className="border-border/50">
            {/* SUCCESS STATE - Email Verification */}
            {signupSuccess ? (
              <>
                <CardHeader className="text-center pb-4">
                  <div className="flex justify-center mb-4">
                    <div className="relative">
                      <div className="w-16 h-16 rounded-full bg-success/10 dark:bg-success/20 flex items-center justify-center">
                        <CheckCircle2 className="w-8 h-8 text-success" />
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-primary/10 dark:bg-primary/20 flex items-center justify-center">
                        <Mail className="w-3.5 h-3.5 text-primary" />
                      </div>
                    </div>
                  </div>
                  <CardTitle className="text-2xl">You're almost there!</CardTitle>
                  <CardDescription className="mt-2">
                    We've sent a verification link to <strong className="text-foreground">{signupEmail}</strong>
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Simple Message */}
                  <div className="rounded-lg border border-border bg-muted/30 p-4 text-center space-y-2">
                    <p className="text-sm text-foreground">
                      Please check your inbox and click the verification link to activate your account.
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Don't forget to check your spam folder if you don't see it.
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-2">
                    <Button 
                      onClick={handleOpenGmail} 
                      className="w-full" 
                      size="lg"
                    >
                      <Mail className="w-4 h-4 mr-2" />
                      Open Gmail
                      <ExternalLink className="w-3.5 h-3.5 ml-2 opacity-70" />
                    </Button>
                    <Button 
                      onClick={handleGoToSignIn} 
                      variant="outline" 
                      className="w-full"
                      size="lg"
                    >
                      <ArrowLeft className="w-4 h-4 mr-2" />
                      Back to Sign In
                    </Button>
                  </div>

                  {/* Help Text */}
                  <div className="rounded-lg bg-muted/30 border border-border/50 p-3">
                    <p className="text-xs text-center text-muted-foreground leading-relaxed">
                      Didn't receive the email? Check your spam folder or{' '}
                      <button
                        onClick={handleResendEmail}
                        disabled={resending}
                        className="text-primary hover:underline font-medium disabled:opacity-50"
                      >
                        {resending ? 'Sending...' : 'resend verification email'}
                      </button>
                    </p>
                  </div>
                </CardContent>
              </>
            ) : (
              /* NORMAL FORM STATE */
              <>
                <CardHeader className="text-center">
                  <CardTitle className="text-2xl">{titles[mode]}</CardTitle>
                  <CardDescription>{descriptions[mode]}</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    {mode === 'signup' && (
                      <div>
                        <Input
                          type="text"
                          placeholder="Full name"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          disabled={loading}
                          style={{ border: '1px solid hsl(var(--input))' }}
                        />
                      </div>
                    )}
                    
                    <div>
                      <Input
                        type="email"
                        placeholder="Email address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        disabled={loading}
                        required
                      />
                    </div>
                    
                    {mode !== 'forgot' && (
                      <div>
                        <Input
                          type="password"
                          placeholder="Password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          disabled={loading}
                          required
                        />
                      </div>
                    )}

                    {mode === 'signup' && (
                      <div>
                        <Input
                          type="password"
                          placeholder="Confirm password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          disabled={loading}
                          required
                        />
                      </div>
                    )}

                    {error && (
                      <p className="text-sm text-destructive text-center">{error}</p>
                    )}

                    <Button type="submit" className="w-full" size="lg" disabled={loading}>
                      {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                      {mode === 'signin' ? 'Sign In' : mode === 'signup' ? 'Create Account' : 'Send Reset Email'}
                    </Button>
                  </form>

                  <div className="mt-6 space-y-2 text-center text-sm">
                    {mode === 'signin' && (
                      <>
                        <button
                          type="button"
                          onClick={() => setMode('forgot')}
                          className="text-muted-foreground hover:text-foreground transition-colors"
                        >
                          Forgot your password?
                        </button>
                        <p className="text-muted-foreground">
                          Don't have an account?{' '}
                          <button
                            type="button"
                            onClick={() => setMode('signup')}
                            className="text-primary font-medium hover:underline"
                          >
                            Sign up
                          </button>
                        </p>
                      </>
                    )}
                    
                    {mode === 'signup' && (
                      <p className="text-muted-foreground">
                        Already have an account?{' '}
                        <button
                          type="button"
                          onClick={() => setMode('signin')}
                          className="text-primary font-medium hover:underline"
                        >
                          Sign in
                        </button>
                      </p>
                    )}
                    
                    {mode === 'forgot' && (
                      <button
                        type="button"
                        onClick={() => setMode('signin')}
                        className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        Back to sign in
                      </button>
                    )}
                  </div>
                </CardContent>
              </>
            )}
          </Card>
        </div>
      </div>

      <Dialog open={showPasswordChangeModal} onOpenChange={setShowPasswordChangeModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="flex items-center justify-center mb-4">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <KeyRound className="w-6 h-6 text-primary" />
              </div>
            </div>
            <DialogTitle className="text-center">Password Reset Required</DialogTitle>
            <DialogDescription className="text-center">
              You're using a temporary password. For your account security, please change it now.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-3 mt-4">
            <Button onClick={handleGoToProfile} className="w-full" size="lg">
              Change Password Now
            </Button>
            <Button onClick={handleContinueToDashboard} variant="outline" className="w-full">
              I'll do it later
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}