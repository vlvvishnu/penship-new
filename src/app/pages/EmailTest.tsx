import { useState } from 'react';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Alert, AlertDescription } from '@/app/components/ui/alert';
import { CheckCircle, XCircle, AlertCircle, Loader2, Mail } from 'lucide-react';
import { projectId, publicAnonKey } from '@/integrations/supabase/client';

export default function EmailTest() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [brevoConfig, setBrevoConfig] = useState<any>(null);
  const [loadingConfig, setLoadingConfig] = useState(false);

  const checkBrevoConfig = async () => {
    setLoadingConfig(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/server/check-brevo`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
          },
        }
      );

      const data = await response.json();
      console.log('🔧 Brevo config:', data);
      setBrevoConfig(data);
    } catch (error: any) {
      console.error('❌ Error checking Brevo config:', error);
      setBrevoConfig({
        configured: false,
        error: error.message,
      });
    } finally {
      setLoadingConfig(false);
    }
  };

  const testEmail = async () => {
    setLoading(true);
    setResult(null);

    try {
      console.log('🧪 Testing email with:', email);
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/server/reset-password`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({ email }),
        }
      );

      const data = await response.json();
      
      console.log('📬 Response:', data);

      setResult({
        success: response.ok,
        status: response.status,
        statusText: response.statusText,
        data,
        timestamp: new Date().toISOString(),
      });
    } catch (error: any) {
      console.error('❌ Error:', error);
      setResult({
        success: false,
        error: error.message,
        timestamp: new Date().toISOString(),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[hsl(220,20%,10%)] text-[hsl(210,40%,96%)] p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">📧 Email System Diagnostic Tool</h1>
          <p className="text-[hsl(215,20%,65%)]">
            Test your Brevo email integration and see detailed response data
          </p>
        </div>

        {/* Brevo Configuration Check */}
        <Card className="bg-[hsl(220,18%,12%)] border-[hsl(220,14%,18%)]">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">🔧 Brevo Configuration Status</CardTitle>
              <Button
                onClick={checkBrevoConfig}
                disabled={loadingConfig}
                variant="outline"
                size="sm"
                className="border-[hsl(220,14%,18%)]"
              >
                {loadingConfig ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Checking...
                  </>
                ) : (
                  'Check Configuration'
                )}
              </Button>
            </div>
            <CardDescription>
              Verify your Brevo API key and sender configuration before testing emails
            </CardDescription>
          </CardHeader>
          {brevoConfig && (
            <CardContent className="space-y-4">
              <Alert className={`border-2 ${
                brevoConfig.configured && brevoConfig.apiKeyValid
                  ? 'border-green-500 bg-green-500/10'
                  : 'border-red-500 bg-red-500/10'
              }`}>
                <div className="flex items-start gap-3">
                  {brevoConfig.configured && brevoConfig.apiKeyValid ? (
                    <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-500 mt-0.5" />
                  )}
                  <div className="flex-1">
                    <div className="font-semibold mb-1">
                      {brevoConfig.configured && brevoConfig.apiKeyValid 
                        ? 'Brevo Configured ✅'
                        : 'Configuration Issue ❌'
                      }
                    </div>
                    <AlertDescription>
                      {brevoConfig.error || brevoConfig.recommendation || 'API key is valid and working'}
                    </AlertDescription>
                  </div>
                </div>
              </Alert>

              {brevoConfig.account && (
                <div className="space-y-2 text-sm">
                  <div className="font-semibold">Account Information:</div>
                  <div className="pl-4 space-y-1 text-[hsl(215,20%,65%)]">
                    <div>Email: {brevoConfig.account.email}</div>
                    {brevoConfig.account.companyName && (
                      <div>Company: {brevoConfig.account.companyName}</div>
                    )}
                  </div>
                </div>
              )}

              {brevoConfig.senders && (
                <div className="space-y-2 text-sm">
                  <div className="font-semibold">
                    Verified Senders ({brevoConfig.senders.verified} of {brevoConfig.senders.total}):
                  </div>
                  <div className="pl-4 space-y-1">
                    {brevoConfig.senders.list?.map((sender: any, idx: number) => (
                      <div key={idx} className="flex items-center gap-2">
                        {sender.active ? (
                          <CheckCircle className="w-4 h-4 text-green-500" />
                        ) : (
                          <XCircle className="w-4 h-4 text-red-500" />
                        )}
                        <span className={sender.active ? 'text-green-400' : 'text-red-400'}>
                          {sender.email}
                          {sender.name && ` (${sender.name})`}
                        </span>
                      </div>
                    ))}
                  </div>
                  {!brevoConfig.senders.hasPenshipSender && (
                    <Alert className="border-orange-500 bg-orange-500/10 mt-2">
                      <AlertCircle className="w-5 h-5 text-orange-500" />
                      <div className="ml-2">
                        <div className="font-semibold">Recommended Action</div>
                        <AlertDescription>
                          Add and verify <code className="bg-black/30 px-1 rounded">noreply@penship.app</code> as a sender at{' '}
                          <a 
                            href="https://app.brevo.com/senders" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-[hsl(38,92%,50%)] hover:underline"
                          >
                            Brevo Senders
                          </a>, or update the server code to use one of your verified senders.
                        </AlertDescription>
                      </div>
                    </Alert>
                  )}
                </div>
              )}
            </CardContent>
          )}
        </Card>

        <Card className="bg-[hsl(220,18%,12%)] border-[hsl(220,14%,18%)]">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="w-5 h-5" />
              Test Password Reset Email
            </CardTitle>
            <CardDescription>
              Enter an email address to test the password reset email flow
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                type="email"
                placeholder="test@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-[hsl(220,22%,9%)] border-[hsl(220,14%,18%)]"
                disabled={loading}
              />
              <Button
                onClick={testEmail}
                disabled={loading || !email}
                className="bg-[hsl(38,92%,50%)] hover:bg-[hsl(38,92%,45%)] text-black"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Testing...
                  </>
                ) : (
                  'Test Email'
                )}
              </Button>
            </div>

            {result && (
              <div className="space-y-4 mt-6">
                {/* Overall Status */}
                <Alert className={`border-2 ${
                  result.success 
                    ? 'border-green-500 bg-green-500/10' 
                    : 'border-red-500 bg-red-500/10'
                }`}>
                  <div className="flex items-start gap-3">
                    {result.success ? (
                      <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-500 mt-0.5" />
                    )}
                    <div className="flex-1">
                      <div className="font-semibold mb-1">
                        {result.success ? 'Request Successful' : 'Request Failed'}
                      </div>
                      <AlertDescription>
                        Status: {result.status} {result.statusText}
                      </AlertDescription>
                    </div>
                  </div>
                </Alert>

                {/* Email Sent Status */}
                {result.data && (
                  <Alert className={`border-2 ${
                    result.data.emailSent === true
                      ? 'border-green-500 bg-green-500/10'
                      : result.data.emailSent === false
                      ? 'border-orange-500 bg-orange-500/10'
                      : 'border-blue-500 bg-blue-500/10'
                  }`}>
                    <div className="flex items-start gap-3">
                      {result.data.emailSent === true ? (
                        <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                      ) : result.data.emailSent === false ? (
                        <AlertCircle className="w-5 h-5 text-orange-500 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-5 h-5 text-blue-500 mt-0.5" />
                      )}
                      <div className="flex-1">
                        <div className="font-semibold mb-1">
                          Email Delivery Status
                        </div>
                        <AlertDescription>
                          {result.data.emailSent === true && (
                            <span className="text-green-400">
                              ✅ Email sent successfully via Brevo! Check your inbox.
                            </span>
                          )}
                          {result.data.emailSent === false && (
                            <span className="text-orange-400">
                              ⚠️ Email could not be sent. See details below.
                            </span>
                          )}
                          {result.data.emailSent === undefined && (
                            <span className="text-blue-400">
                              ℹ️ Generic response (user may not exist)
                            </span>
                          )}
                        </AlertDescription>
                      </div>
                    </div>
                  </Alert>
                )}

                {/* Response Data */}
                <Card className="bg-[hsl(220,22%,9%)] border-[hsl(220,14%,18%)]">
                  <CardHeader>
                    <CardTitle className="text-base">Server Response Data</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <pre className="text-xs overflow-x-auto p-4 bg-black/30 rounded-lg">
                      {JSON.stringify(result.data || result, null, 2)}
                    </pre>
                  </CardContent>
                </Card>

                {/* Temporary Password (Dev Mode) */}
                {result.data?.tempPassword && (
                  <Alert className="border-2 border-yellow-500 bg-yellow-500/10">
                    <AlertCircle className="w-5 h-5 text-yellow-500" />
                    <div className="ml-2">
                      <div className="font-semibold mb-1">Development Mode - Email Failed</div>
                      <AlertDescription>
                        <div className="font-mono text-lg my-2 p-3 bg-black/30 rounded">
                          {result.data.tempPassword}
                        </div>
                        <div className="text-sm mt-2">
                          ⚠️ The email could not be sent. Use this temporary password to test the login flow.
                        </div>
                      </AlertDescription>
                    </div>
                  </Alert>
                )}

                {/* Email Error Details */}
                {result.data?.emailError && (
                  <Alert className="border-2 border-red-500 bg-red-500/10">
                    <XCircle className="w-5 h-5 text-red-500" />
                    <div className="ml-2">
                      <div className="font-semibold mb-1">Email Error Details</div>
                      <AlertDescription>
                        <div className="text-sm font-mono bg-black/30 p-3 rounded mt-2 overflow-x-auto">
                          {result.data.emailError}
                        </div>
                      </AlertDescription>
                    </div>
                  </Alert>
                )}

                {/* Troubleshooting Tips */}
                {result.data?.emailSent === false && (
                  <Card className="bg-[hsl(220,18%,12%)] border-[hsl(220,14%,18%)]">
                    <CardHeader>
                      <CardTitle className="text-base">🔍 Troubleshooting Tips</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                      <div className="flex items-start gap-2">
                        <div className="font-semibold min-w-[40px]">1.</div>
                        <div>
                          <strong>Check Sender Verification:</strong> Visit{' '}
                          <a 
                            href="https://app.brevo.com/senders" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-[hsl(38,92%,50%)] hover:underline"
                          >
                            Brevo Senders
                          </a>
                          {' '}and verify that <code className="bg-black/30 px-1 rounded">noreply@penship.app</code> is verified.
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <div className="font-semibold min-w-[40px]">2.</div>
                        <div>
                          <strong>Check API Key:</strong> Ensure your BREVO_API_KEY is valid at{' '}
                          <a 
                            href="https://app.brevo.com/settings/keys/api" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-[hsl(38,92%,50%)] hover:underline"
                          >
                            Brevo API Keys
                          </a>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <div className="font-semibold min-w-[40px]">3.</div>
                        <div>
                          <strong>Check IP Restrictions:</strong> Verify IP restrictions are disabled at{' '}
                          <a 
                            href="https://app.brevo.com/security/authorised_ips" 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-[hsl(38,92%,50%)] hover:underline"
                          >
                            Brevo Security
                          </a>
                        </div>
                      </div>
                      <div className="flex items-start gap-2">
                        <div className="font-semibold min-w-[40px]">4.</div>
                        <div>
                          <strong>Check Server Logs:</strong> Open{' '}
                          <a 
                            href={`https://supabase.com/dashboard/project/${projectId}/functions`}
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-[hsl(38,92%,50%)] hover:underline"
                          >
                            Supabase Function Logs
                          </a>
                          {' '}for detailed error messages
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Success Next Steps */}
                {result.data?.emailSent === true && (
                  <Card className="bg-green-500/10 border-green-500">
                    <CardHeader>
                      <CardTitle className="text-base text-green-400">✅ Next Steps</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2 text-sm">
                      <div>1. Check your inbox for email from <strong>Penship</strong></div>
                      <div>2. If not in inbox, check your <strong>spam/junk folder</strong></div>
                      <div>3. Email should arrive within <strong>1-2 minutes</strong></div>
                      <div>4. Copy the temporary password from the email</div>
                      <div>5. Use it to sign in to your Penship account</div>
                    </CardContent>
                  </Card>
                )}

                <div className="text-xs text-[hsl(215,20%,65%)]">
                  Tested at: {new Date(result.timestamp).toLocaleString()}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Instructions */}
        <Card className="bg-[hsl(220,18%,12%)] border-[hsl(220,14%,18%)]">
          <CardHeader>
            <CardTitle className="text-base">📋 How to Use This Tool</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-[hsl(215,20%,65%)]">
            <div>1. Enter the email address of an existing Penship user</div>
            <div>2. Click "Test Email" to trigger a password reset</div>
            <div>3. Review the detailed response data above</div>
            <div>4. Check if <code className="bg-black/30 px-1 rounded">emailSent: true</code></div>
            <div>5. If true, check your email inbox. If false, review the error details and troubleshooting tips.</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}