import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/app/components/ui/dialog';
import { Button } from '@/app/components/ui/button';
import { Shield, AlertCircle, Loader2, Download, CheckCircle, RefreshCw, X, ExternalLink } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { projectId } from '/utils/supabase/info';
import { supabase } from '@/integrations/supabase/client';
import { jsPDF } from 'jspdf';
import { TitlePageData } from './TitlePageEditor';
import { elementsToPlainTextString } from '@/app/utils/pdfHelpers';

// ─────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────
function ensureWebCrypto() {
  if (typeof window === 'undefined') throw new Error('Crypto not available on server');
  if (!window.crypto || !window.crypto.subtle) throw new Error('Web Crypto API not available in this browser');
}

function addTitlePageToPDF(doc: jsPDF, titlePage: TitlePageData, scriptTitle: string) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  doc.setFontSize(14);
  doc.setFont('courier', 'bold');
  const titleLines = doc.splitTextToSize(titlePage.title || scriptTitle, pageWidth - 80);
  let titleY = pageHeight / 3;
  titleLines.forEach((line: string) => {
    const titleWidth = doc.getTextWidth(line);
    doc.text(line, (pageWidth - titleWidth) / 2, titleY);
    titleY += 7;
  });

  titleY += 10;
  doc.setFontSize(12);
  doc.setFont('courier', 'normal');
  const writtenByText = 'Written by';
  const writtenByWidth = doc.getTextWidth(writtenByText);
  doc.text(writtenByText, (pageWidth - writtenByWidth) / 2, titleY);

  titleY += 7;
  const authorLines = doc.splitTextToSize(titlePage.writtenBy, pageWidth - 80);
  authorLines.forEach((line: string) => {
    const authorWidth = doc.getTextWidth(line);
    doc.text(line, (pageWidth - authorWidth) / 2, titleY);
    titleY += 6;
  });

  let bottomY = pageHeight - 40;
  if (titlePage.contact) {
    const contactLines = doc.splitTextToSize(titlePage.contact, 70);
    contactLines.forEach((line: string) => { doc.text(line, 20, bottomY); bottomY += 6; });
  }

  bottomY = pageHeight - 40;
  if (titlePage.draft) {
    const draftText = `Draft: ${titlePage.draft}`;
    const draftWidth = doc.getTextWidth(draftText);
    doc.text(draftText, pageWidth - 20 - draftWidth, bottomY);
    bottomY += 6;
  }

  if (titlePage.date) {
    const dateWidth = doc.getTextWidth(titlePage.date);
    doc.text(titlePage.date, pageWidth - 20 - dateWidth, bottomY);
  }

  if (titlePage.showCopyright) {
    const year = new Date().getFullYear();
    const copyrightText = `Copyright © ${year}`;
    const copyrightWidth = doc.getTextWidth(copyrightText);
    doc.setFontSize(10);
    doc.text(copyrightText, (pageWidth - copyrightWidth) / 2, pageHeight - 20);
  }
}

function downloadBase64PDF(base64: string, filename: string) {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  const blob = new Blob([bytes.buffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// ─────────────────────────────────────────────
// Props
// ─────────────────────────────────────────────
interface CopyrightModalProps {
  isOpen: boolean;
  onClose: () => void;
  scriptId: string;
  scriptTitle: string;
  scriptContent: any[];
  titlePage?: TitlePageData;
  onStatusChange: (status: string) => void;
}

// ─────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────
export function CopyrightModal({
  isOpen,
  onClose,
  scriptId,
  scriptTitle,
  scriptContent,
  titlePage,
  onStatusChange,
}: CopyrightModalProps) {
  const { user } = useAuth();
  const { toast } = useToast();

  const [loading, setLoading] = useState(false);
  const [checkingExisting, setCheckingExisting] = useState(false);
  const [existingCopyright, setExistingCopyright] = useState<any>(null);
  const [success, setSuccess] = useState(false);
  const [showWarning, setShowWarning] = useState(false);

  // Certificate data
  const [hash, setHash] = useState('');
  const [formattedDate, setFormattedDate] = useState('');
  const [author, setAuthor] = useState('');
  const [emailSentTo, setEmailSentTo] = useState('');
  const [certificateId, setCertificateId] = useState('');
  const [signature, setSignature] = useState('');

  // In-session download data (only available after a fresh generation, not when loading existing)
  const [scriptPdfBase64, setScriptPdfBase64] = useState('');
  const [certificatePdfBase64, setCertificatePdfBase64] = useState('');
  const [safeTitle, setSafeTitle] = useState('');
  const [dateStr, setDateStr] = useState('');

  const getAccessToken = async (): Promise<string> => {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (!token) throw new Error('No active session — please sign in again.');
    return token;
  };

  // Show the download-now warning after a short delay once PDFs are in memory
  useEffect(() => {
    if (success && !existingCopyright && scriptPdfBase64) {
      const timer = setTimeout(() => setShowWarning(true), 600);
      return () => clearTimeout(timer);
    }
  }, [success, existingCopyright, scriptPdfBase64]);

  // ── Check for existing certificate when modal opens ──
  const checkExistingCopyright = async () => {
    if (!user) return;
    setCheckingExisting(true);
    try {
      const token = await getAccessToken();
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/copyright-certificate/${scriptId}`,
        { method: 'GET', headers: { 'Authorization': `Bearer ${token}` } }
      );
      if (!response.ok) return; // 404 = no existing cert, that's fine

      const data = await response.json();
      if (data.exists) {
        setExistingCopyright(data);
        setHash(data.hash);
        setFormattedDate(data.formattedDate);
        setAuthor(data.author);
        setEmailSentTo(data.emailSentTo || user.email || '');
        setCertificateId(data.certificateId || '');
        setSignature(data.signature || '');
        // No PDFs in memory for existing certs — user gets them from email
        setScriptPdfBase64('');
        setCertificatePdfBase64('');
        setSuccess(true);
        onStatusChange('protected');
      }
    } catch (error) {
      console.error('Error checking existing copyright:', error);
    } finally {
      setCheckingExisting(false);
    }
  };

  useEffect(() => {
    if (isOpen) checkExistingCopyright();
  }, [isOpen]);

  // ── Generate new certificate ──
  const handleProtect = async () => {
    if (!user) {
      toast({ title: 'Error', description: 'You must be signed in to generate certificates', variant: 'destructive' });
      return;
    }

    setLoading(true);
    try {
      // Step 1: Build the script PDF on the client
      const scriptDoc = new jsPDF();

      if (titlePage?.includeTitlePage) {
        addTitlePageToPDF(scriptDoc, titlePage, scriptTitle);
        scriptDoc.addPage();
      }

      const rawContent = elementsToPlainTextString(scriptContent);
      scriptDoc.setFontSize(12);
      scriptDoc.setFont('courier', 'normal');
      const lines = scriptDoc.splitTextToSize(rawContent, 170);
      let y = 20;
      for (const line of lines) {
        if (y > 280) { scriptDoc.addPage(); y = 20; }
        scriptDoc.text(line, 20, y);
        y += 6;
      }

      const pdfArrayBuffer = scriptDoc.output('arraybuffer');

      // Step 2: Hash the script PDF
      ensureWebCrypto();
      const hashBuffer = await window.crypto.subtle.digest('SHA-256', pdfArrayBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const pdfHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');

      // Step 3: Convert script PDF to base64
      const pdfBlob = new Blob([pdfArrayBuffer], { type: 'application/pdf' });
      const pdfBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
        reader.onerror = () => reject(new Error('Failed to read PDF'));
        reader.readAsDataURL(pdfBlob);
      });

      const safe = scriptTitle.replace(/[^a-zA-Z0-9]/g, '_');
      const dStr = new Date().toISOString().split('T')[0];

      // Step 4: Send hash + real script PDF to server.
      //         Server signs, builds the beautiful certificate PDF, sends the email,
      //         and returns the certificate PDF base64 back to us for in-session download.
      const token = await getAccessToken();
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/copyright-certificate`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({
            title: scriptTitle,
            author: user.email || 'Unknown',
            scriptId,
            hash: pdfHash,
            scriptPdfBase64: pdfBase64,  // Real PDF — server attaches this to the email
            // No certificatePdfBase64 needed — server builds it
          }),
        }
      );

      if (!response.ok) {
        const errText = await response.text();
        let errData: any;
        try { errData = JSON.parse(errText); } catch { errData = { error: errText }; }
        throw new Error(errData.error || `Server error: ${response.status}`);
      }

      const data = await response.json();

      // Step 5: Store all results for display & download
      setHash(pdfHash);
      setFormattedDate(data.formattedDate);
      setAuthor(data.author);
      setEmailSentTo(data.emailSentTo || '');
      setCertificateId(data.certificateId || '');
      setSignature(data.signature || '');
      setScriptPdfBase64(pdfBase64);
      // Server built the certificate — use what it returned
      setCertificatePdfBase64(data.certificatePdfBase64 || '');
      setSafeTitle(safe);
      setDateStr(dStr);
      setExistingCopyright(null);
      setSuccess(true);
      onStatusChange('protected');

      if (!data.emailSent) {
        toast({
          title: 'Certificate generated',
          description: 'Certificate saved, but the email could not be sent. Please download your files now.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Error generating certificate:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to generate certificate',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  // ── Reset and close ──
  const resetState = () => {
    setSuccess(false);
    setHash('');
    setFormattedDate('');
    setAuthor('');
    setEmailSentTo('');
    setCertificateId('');
    setSignature('');
    setScriptPdfBase64('');
    setCertificatePdfBase64('');
    setExistingCopyright(null);
    setShowWarning(false);
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const isExistingCert = !!existingCopyright;
  const hasPdfsInMemory = !!scriptPdfBase64 && !!certificatePdfBase64;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Shield className="w-6 h-6 text-primary" />
            </div>
            <div>
              <DialogTitle>{success ? 'Script Protected!' : 'Protect Your Work'}</DialogTitle>
              <DialogDescription>
                {success ? 'Your copyright certificate is ready' : 'Generate a cryptographic timestamp'}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          {!success ? (
            <>
              <div className="rounded-lg border p-4 flex gap-3 bg-muted border-border">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-foreground/60" />
                <p className="text-sm text-foreground/80">
                  Your script will be hashed with SHA-256 and cryptographically signed
                  by Penship servers using HMAC-SHA256. A QR-verified certificate will
                  be emailed to you.
                </p>
              </div>

              <div className="rounded-lg border p-4 bg-muted border-border">
                <h4 className="font-semibold mb-2 text-foreground">What you'll receive:</h4>
                <ul className="text-sm space-y-1 text-foreground/70">
                  <li>• PDF copy of your original script</li>
                  <li>• Server-signed certificate with HMAC-SHA256</li>
                  <li>• QR code linking to live verification page</li>
                  <li>• Both files sent directly to your email</li>
                </ul>
              </div>

              <div className="text-xs text-foreground/60">
                <strong className="text-foreground/80">Script:</strong> {scriptTitle}
              </div>
            </>
          ) : (
            <>
              <div className="rounded-lg border p-4 bg-green-100 border-green-400 dark:bg-green-900 dark:border-green-700">
                <div className="flex gap-3">
                  <CheckCircle className="h-5 w-5 flex-shrink-0 mt-0.5 text-green-700 dark:text-green-400" />
                  <div>
                    <p className="text-sm font-semibold text-green-900 dark:text-green-100">
                      {isExistingCert ? 'This script was previously protected.' : 'Your script has been protected!'}
                    </p>
                    <p className="text-sm mt-0.5 text-green-800 dark:text-green-200">
                      The original script and signed certificate{' '}
                      {isExistingCert ? 'were' : 'have been'} sent to{' '}
                      <strong>{emailSentTo}</strong>.
                    </p>
                    <p className="text-xs mt-1 text-green-700 dark:text-green-300">
                      Protected on {formattedDate}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-lg border p-4 space-y-3 bg-muted border-border">
                {/* Hash */}
                <div>
                  <p className="text-xs font-semibold mb-1 text-foreground/70">SHA-256 Hash</p>
                  <code className="text-xs px-2 py-1.5 rounded block overflow-x-auto break-all bg-background border border-border text-foreground">
                    {hash}
                  </code>
                </div>

                {/* Certificate ID + verify link */}
                {certificateId && (
                  <div>
                    <p className="text-xs font-semibold mb-1 text-foreground/70">Certificate ID</p>
                    <div className="flex items-center gap-2">
                      <code className="text-xs px-2 py-1.5 rounded flex-1 bg-background border border-border text-foreground font-mono">
                        {certificateId}
                      </code>
                      <a
                        href={`/verify?cert=${certificateId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-shrink-0 text-primary hover:text-primary/80 transition-colors"
                        title="Verify certificate"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                )}

                {/* Download buttons — only available in-session after fresh generation */}
                {hasPdfsInMemory ? (
                  <div className="flex flex-col gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => downloadBase64PDF(scriptPdfBase64, `${safeTitle}_${dateStr}.pdf`)}
                      className="w-full justify-start"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download Script PDF
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => downloadBase64PDF(certificatePdfBase64, `${safeTitle}_certificate_${dateStr}.pdf`)}
                      className="w-full justify-start"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download Certificate PDF
                    </Button>

                    {showWarning && (
                      <div className="rounded-lg border p-3 mt-1 bg-amber-50 border-amber-400 dark:bg-amber-950 dark:border-amber-600">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs leading-relaxed text-amber-900 dark:text-amber-100">
                            📥 <strong>Download now.</strong> These links are only available
                            during this session — you can always access your files from
                            the email we sent.
                          </p>
                          <button
                            onClick={() => setShowWarning(false)}
                            className="flex-shrink-0 mt-0.5 transition-colors text-amber-700 dark:text-amber-400 hover:text-amber-900 dark:hover:text-amber-100"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-foreground/70">
                    📧 Your original script and signed certificate are available in the
                    email we sent. To generate a fresh set, click <strong>Generate New</strong> below.
                  </p>
                )}
              </div>

              <div className="rounded-lg border p-3 text-xs bg-muted border-border text-foreground/70">
                <strong className="text-foreground/90">Verify anytime:</strong>{' '}
                Scan the QR code on your certificate or visit{' '}
                <span className="text-primary font-medium">penship.in/verify</span> to confirm
                authenticity. Any tampering is mathematically detectable.
              </div>
            </>
          )}
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          {!success ? (
            <>
              <Button variant="outline" onClick={handleClose} disabled={loading || checkingExisting}>
                Cancel
              </Button>
              <Button onClick={handleProtect} disabled={loading || checkingExisting}>
                {loading ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Generating...</>
                ) : checkingExisting ? (
                  <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Checking...</>
                ) : (
                  <><Shield className="w-4 h-4 mr-2" />Protect Now</>
                )}
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                onClick={() => {
                  resetState();
                }}
                className="w-full sm:w-auto"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Generate New
              </Button>
              <Button onClick={handleClose} className="w-full sm:w-auto">
                Done
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}