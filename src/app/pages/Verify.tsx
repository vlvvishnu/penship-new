import { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router';
import { Button } from '@/app/components/ui/button';
import { Input } from '@/app/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Shield, CheckCircle2, XCircle, Copy, Trash2, FileUp, ArrowLeft, Loader2 } from 'lucide-react';
import { projectId } from '/utils/supabase/info';

type Tab = 'script' | 'certificate';

export default function Verify() {
  const [searchParams] = useSearchParams();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState<Tab>('script');

  // ── Tab 1: Verify Script & Hash ──
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [hash, setHash] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<'match' | 'mismatch' | null>(null);
  const [computedHash, setComputedHash] = useState('');
  const [loading, setLoading] = useState(false);

  // ── Tab 2: Verify Certificate ──
  const [certId, setCertId] = useState('');
  const [certResult, setCertResult] = useState<any>(null);
  const [certLoading, setCertLoading] = useState(false);

  // Pre-fill from URL params
  useEffect(() => {
    const urlHash = searchParams.get('hash');
    const urlCert = searchParams.get('cert');
    if (urlCert) {
      setCertId(urlCert);
      setActiveTab('certificate');
      // Auto-verify when cert ID comes from QR code / URL
      autoVerifyCert(urlCert.trim().toUpperCase());
    } else if (urlHash) {
      setHash(urlHash);
      setActiveTab('script');
    }
  }, [searchParams]);

  const computeSHA256 = async (data: ArrayBuffer): Promise<string> => {
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  };

  const isValidHash = (h: string): boolean => /^[0-9a-fA-F]{64}$/.test(h.trim());

  const copyToClipboard = (text: string, label = 'Hash') => {
    navigator.clipboard.writeText(text);
    toast({ title: 'Copied!', description: `${label} copied to clipboard.` });
  };

  // ─────────────────────────────────────────────
  // TAB 1 — Verify Script & Hash
  // ─────────────────────────────────────────────
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;
    if (selectedFile.type !== 'application/pdf') {
      toast({ title: 'Invalid file type', description: 'Please upload a PDF file.', variant: 'destructive' });
      return;
    }
    setFile(selectedFile);
    setResult(null);
    setComputedHash('');
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (!droppedFile) return;
    if (droppedFile.type !== 'application/pdf') {
      toast({ title: 'Invalid file type', description: 'Please upload a PDF file.', variant: 'destructive' });
      return;
    }
    setFile(droppedFile);
    setResult(null);
    setComputedHash('');
  };

  const handleVerify = async () => {
    if (!hash.trim()) {
      toast({ title: 'Missing hash', description: 'Please enter the SHA256 hash from your certificate.', variant: 'destructive' });
      return;
    }
    if (!isValidHash(hash)) {
      toast({ title: 'Invalid hash', description: 'Please enter a valid 64-character hex hash.', variant: 'destructive' });
      return;
    }
    if (!file) {
      toast({ title: 'Missing file', description: 'Please upload your original script PDF.', variant: 'destructive' });
      return;
    }

    setLoading(true);
    setResult(null);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const computed = await computeSHA256(arrayBuffer);
      setComputedHash(computed);
      setResult(computed === hash.trim().toLowerCase() ? 'match' : 'mismatch');
    } catch (error) {
      console.error('Verification error:', error);
      toast({ title: 'Verification failed', description: 'Could not compute hash. Please try again.', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setHash('');
    setFile(null);
    setResult(null);
    setComputedHash('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // ─────────────────────────────────────────────
  // TAB 2 — Verify Certificate
  // ─────────────────────────────────────────────
  const autoVerifyCert = async (id: string) => {
    if (!id) return;
    setCertLoading(true);
    setCertResult(null);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/copyright-certificate/verify/${id}`,
        { method: 'GET', headers: { 'Content-Type': 'application/json' } }
      );
      const data = await response.json();
      setCertResult(data);
    } catch {
      toast({ title: 'Error', description: 'Could not reach the verification server.', variant: 'destructive' });
    } finally {
      setCertLoading(false);
    }
  };

  const handleVerifyCert = async () => {
    const idToVerify = certId.trim().toUpperCase();
    if (!idToVerify) {
      toast({ title: 'Missing input', description: 'Please enter a Certificate ID.', variant: 'destructive' });
      return;
    }
    await autoVerifyCert(idToVerify);
  };

  const handleClearCert = () => {
    setCertId('');
    setCertResult(null);
  };


  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span className="text-sm">Back to Penship</span>
          </Link>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-primary" />
            <span className="font-bold font-['Kyiv_Type_Serif']">Penship Verify</span>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-foreground mb-2">Certificate Verification</h1>
          <p className="text-muted-foreground">
            Verify your original script or validate a Penship certificate
          </p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-muted rounded-lg mb-6">
          <button
            onClick={() => setActiveTab('script')}
            className={`flex-1 py-2.5 px-4 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'script'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Verify Script & Hash
          </button>
          <button
            onClick={() => setActiveTab('certificate')}
            className={`flex-1 py-2.5 px-4 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'certificate'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Verify Certificate
          </button>
        </div>

        {/* ═══════════════════════════════════════════
            TAB 1 — Verify Script & Hash
        ════════════════════════════════════════════ */}
        {activeTab === 'script' && (
          <div className="space-y-6">
            <div className="text-center mb-4">
              <p className="text-muted-foreground text-sm">
                Upload your <strong>original script PDF</strong> (NOT the certificate) to verify its hash
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                SHA256 Hash (from your certificate)
              </label>
              <Input
                value={hash}
                onChange={(e) => setHash(e.target.value)}
                placeholder="e.g., a1b2c3d4e5f67890abcdef1234567890abcdef1234567890abcdef1234567890"
                className="font-mono text-sm"
                maxLength={64}
              />
              {hash && !isValidHash(hash) && (
                <p className="text-xs text-destructive">
                  Hash must be exactly 64 hex characters (0–9, a–f)
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Upload Original Script PDF
              </label>
              <div
                onDrop={handleDrop}
                onDragOver={(e) => e.preventDefault()}
                onClick={() => fileInputRef.current?.click()}
                className="relative border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:border-primary/50 hover:bg-muted/30 transition-colors"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <FileUp className="w-8 h-8 mx-auto mb-3 text-muted-foreground" />
                {file ? (
                  <div>
                    <p className="text-sm font-medium text-foreground">{file.name}</p>
                    <p className="text-xs text-muted-foreground mt-1">{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                ) : (
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Click or drag your <strong>original script PDF</strong> here
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      The script file (e.g., yourscript.pdf) — NOT the certificate
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={handleVerify}
                disabled={loading || !hash.trim() || !file}
                className="flex-1"
              >
                {loading ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Verifying...</>
                ) : 'Verify'}
              </Button>
              <Button variant="outline" onClick={handleClear} className="px-4">
                <Trash2 className="w-4 h-4 mr-2" />
                Clear
              </Button>
            </div>

            {result && (
              <div className={`p-6 rounded-lg border-2 ${
                result === 'match' ? 'bg-success/10 border-success/30' : 'bg-destructive/10 border-destructive/30'
              }`}>
                <div className="flex items-center gap-3 mb-4">
                  {result === 'match' ? (
                    <>
                      <CheckCircle2 className="w-8 h-8 text-success" />
                      <div>
                        <h3 className="text-lg font-bold text-success">✅ Hash matches — file is unmodified</h3>
                        <p className="text-sm text-foreground/80">
                          This is the exact original file that was protected.
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-8 h-8 text-destructive" />
                      <div>
                        <h3 className="text-lg font-bold text-destructive">❌ Hash does NOT match</h3>
                        <p className="text-sm text-foreground/80">
                          This file has been modified, or you may have uploaded the certificate instead of the script.
                        </p>
                      </div>
                    </>
                  )}
                </div>

                <div className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium text-muted-foreground">Input Hash:</span>
                    <code className="ml-2 font-mono text-xs break-all text-foreground">{hash.toLowerCase()}</code>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="flex-1">
                      <span className="font-medium text-muted-foreground">Computed Hash:</span>
                      <code className="ml-2 font-mono text-xs break-all text-foreground">{computedHash}</code>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => copyToClipboard(computedHash)} className="shrink-0">
                      <Copy className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-8 p-4 bg-muted/50 rounded-lg text-sm text-muted-foreground">
              <h4 className="font-semibold text-foreground mb-2">How to verify:</h4>
              <ol className="list-decimal list-inside space-y-1">
                <li>Copy the SHA256 hash from your certificate PDF</li>
                <li>Upload the <strong>original script PDF</strong> (not the certificate)</li>
                <li>Click "Verify" — hashes will be compared instantly in your browser</li>
              </ol>
              <p className="mt-3 text-xs">
                <strong>Note:</strong> Verification happens entirely in your browser — no file is uploaded to any server.
              </p>
            </div>
          </div>
        )}

        {/* ═══════════════════════════════════════════
            TAB 2 — Verify Certificate
        ════════════════════════════════════════════ */}
        {activeTab === 'certificate' && (
          <div className="space-y-6">
            <div className="text-center mb-4">
              <p className="text-muted-foreground text-sm">
                Enter your Certificate ID to verify its authenticity
              </p>
            </div>

            {/* Certificate ID input */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Certificate ID
              </label>
              <Input
                value={certId}
                onChange={(e) => setCertId(e.target.value.toUpperCase())}
                placeholder="e.g., D06E9D5016DF9DBE"
                className="font-mono text-sm"
                maxLength={16}
              />
              <p className="text-xs text-muted-foreground">
                Found on your certificate PDF, in your email, or by scanning the QR code.
              </p>
            </div>

            {/* Verify button */}
            <div className="flex gap-3">
              <Button
                onClick={handleVerifyCert}
                disabled={certLoading || !certId.trim()}
                className="flex-1"
              >
                {certLoading ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Verifying...</>
                ) : 'Verify Certificate'}
              </Button>
              <Button variant="outline" onClick={handleClearCert} className="px-4">
                <Trash2 className="w-4 h-4 mr-2" />
                Clear
              </Button>
            </div>

            {/* Result */}
            {certResult && (
              <div className={`p-6 rounded-lg border-2 ${
                certResult.valid
                  ? 'bg-success/10 border-success/30'
                  : 'bg-destructive/10 border-destructive/30'
              }`}>
                <div className="flex items-center gap-3 mb-4">
                  {certResult.valid ? (
                    <>
                      <CheckCircle2 className="w-8 h-8 text-success" />
                      <div>
                        <h3 className="text-lg font-bold text-success">✅ VALID — Certificate Verified</h3>
                        <p className="text-sm text-foreground/80">
                          Server signature matches. This certificate has not been altered.
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-8 h-8 text-destructive" />
                      <div>
                        <h3 className="text-lg font-bold text-destructive">❌ INVALID — Verification Failed</h3>
                        <p className="text-sm text-foreground/80">
                          {certResult.reason || 'The certificate could not be verified.'}
                        </p>
                      </div>
                    </>
                  )}
                </div>

                {certResult.valid && (
                  <div className="space-y-3 text-sm mt-4">
                    {/* Simple fields — label + value on same line */}
                    {certResult.title && (
                      <div className="flex gap-2">
                        <span className="font-medium text-muted-foreground w-28 shrink-0">Title</span>
                        <span className="text-foreground">{certResult.title}</span>
                      </div>
                    )}
                    {certResult.author && (
                      <div className="flex gap-2">
                        <span className="font-medium text-muted-foreground w-28 shrink-0">Author</span>
                        <span className="text-foreground">{certResult.author}</span>
                      </div>
                    )}
                    {certResult.formattedDate && (
                      <div className="flex gap-2">
                        <span className="font-medium text-muted-foreground w-28 shrink-0">Protected On</span>
                        <span className="text-foreground">{certResult.formattedDate}</span>
                      </div>
                    )}
                    {certResult.certificateId && (
                      <div className="flex gap-2">
                        <span className="font-medium text-muted-foreground w-28 shrink-0">Certificate ID</span>
                        <code className="font-mono text-xs text-foreground">{certResult.certificateId}</code>
                      </div>
                    )}

                    {/* Long hex fields — label above, monospace value in its own box */}
                    {certResult.hash && (
                      <div>
                        <p className="font-medium text-muted-foreground mb-1">Content Hash (SHA-256)</p>
                        <div className="flex items-start gap-2">
                          <code className="font-mono text-xs break-all bg-muted px-2 py-2 rounded flex-1 text-foreground leading-relaxed">
                            {certResult.hash}
                          </code>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => copyToClipboard(certResult.hash, 'Hash')}
                            className="shrink-0 mt-0.5"
                          >
                            <Copy className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    )}
                    {certResult.signature && (
                      <div>
                        <p className="font-medium text-muted-foreground mb-1">Server Signature (HMAC-SHA256)</p>
                        <code className="font-mono text-xs break-all bg-muted px-2 py-2 rounded block text-foreground leading-relaxed">
                          {certResult.signature}
                        </code>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Info box */}
            <div className="mt-8 p-4 bg-muted/50 rounded-lg text-sm text-muted-foreground">
              <h4 className="font-semibold text-foreground mb-2">How certificate verification works:</h4>
              <ol className="list-decimal list-inside space-y-1">
                <li>Enter the Certificate ID from your certificate PDF or email</li>
                <li>The server recomputes the HMAC-SHA256 signature using its secret key</li>
                <li>If the recomputed signature matches the stored one → ✅ VALID</li>
                <li>If any value was altered → ❌ INVALID</li>
              </ol>
              <p className="mt-3 text-xs">
                <strong>Security:</strong> The HMAC-SHA256 signature is computed with a server-only secret.
                Any tampering is mathematically provable and will always cause verification to fail.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}