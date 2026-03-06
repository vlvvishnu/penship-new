import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { PDFDocument, StandardFonts, rgb } from "https://esm.sh/pdf-lib@1.17.1";
import qrcode from "https://esm.sh/qrcode@1.5.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// ─────────────────────────────────────────────
// AUTH
// ─────────────────────────────────────────────
async function validateAuth(req: Request): Promise<{ valid: boolean; userId?: string; email?: string; error?: string }> {
  const authHeader = req.headers.get('authorization');
  if (!authHeader) return { valid: false, error: 'Missing authorization header' };

  const token = authHeader.replace('Bearer ', '');
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !serviceRoleKey) return { valid: false, error: 'Server configuration error' };

  const supabase = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } });
  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) return { valid: false, error: 'Invalid or expired token' };

  return { valid: true, userId: user.id, email: user.email };
}

// ─────────────────────────────────────────────
// HMAC SIGNING
// ─────────────────────────────────────────────
async function generateHmacSignature(hash: string, timestampUtc: string): Promise<string> {
  const secret = Deno.env.get('PENSHIP_SIGNING_SECRET');
  if (!secret) throw new Error('PENSHIP_SIGNING_SECRET not set');

  const encoder = new TextEncoder();
  const keyData = encoder.encode(secret);
  const message = encoder.encode(`${hash}|${timestampUtc}`);

  const cryptoKey = await crypto.subtle.importKey('raw', keyData, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const signatureBuffer = await crypto.subtle.sign('HMAC', cryptoKey, message);
  const signatureArray = Array.from(new Uint8Array(signatureBuffer));
  return signatureArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

async function verifyHmacSignature(hash: string, timestampUtc: string, storedSignature: string): Promise<boolean> {
  try {
    const recomputed = await generateHmacSignature(hash, timestampUtc);
    if (recomputed.length !== storedSignature.length) return false;
    let diff = 0;
    for (let i = 0; i < recomputed.length; i++) {
      diff |= recomputed.charCodeAt(i) ^ storedSignature.charCodeAt(i);
    }
    return diff === 0;
  } catch {
    return false;
  }
}

// ─────────────────────────────────────────────
// QR CODE — pixel matrix approach, zero canvas/DOM needed
// qrcode.create() is pure JS and works in Deno
// ─────────────────────────────────────────────
function drawQRCode(
  page: any,
  url: string,
  originX: number,   // left edge (pdf-lib points, bottom-origin)
  originY: number,   // bottom edge
  totalSize: number,
) {
  try {
    const qr = (qrcode as any).create(url, { errorCorrectionLevel: 'M' });
    const modules = qr.modules;
    const count: number = modules.size;
    const cell = totalSize / count;

    // White background
    page.drawRectangle({ x: originX, y: originY, width: totalSize, height: totalSize, color: rgb(1, 1, 1) });

    for (let row = 0; row < count; row++) {
      for (let col = 0; col < count; col++) {
        if (modules.data[row * count + col]) {
          page.drawRectangle({
            x: originX + col * cell,
            y: originY + (count - 1 - row) * cell, // flip: row 0 = top in QR, top in PDF = high Y
            width: cell,
            height: cell,
            color: rgb(0, 0, 0),
          });
        }
      }
    }
  } catch (e) {
    console.error('QR draw error:', e);
    // Fallback placeholder so the rest of the cert renders
    page.drawRectangle({ x: originX, y: originY, width: totalSize, height: totalSize, color: rgb(0.9, 0.9, 0.9) });
  }
}

// ─────────────────────────────────────────────
// TEXT WRAP HELPER
// ─────────────────────────────────────────────
function wrapText(text: string, font: any, fontSize: number, maxWidth: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

// ─────────────────────────────────────────────
// BEAUTIFUL CERTIFICATE PDF
// pdf-lib = pure TypeScript, zero browser globals, works in Deno
// ─────────────────────────────────────────────
async function buildCertificatePdfBase64(
  scriptTitle: string,
  author: string,
  formattedDate: string,
  hash: string,
  timestampUtc: string,
  signature: string,
  certificateId: string,
): Promise<string> {
  const pdfDoc = await PDFDocument.create();

  // A4: 595 × 842 pt
  const page = pdfDoc.addPage([595, 842]);
  const W = 595;
  const H = 842;

  // ── Fonts ──
  const fBold    = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fReg     = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fMono    = await pdfDoc.embedFont(StandardFonts.Courier);
  const fMonoBold = await pdfDoc.embedFont(StandardFonts.CourierBold);

  // ── Colours ──
  const gold      = rgb(0.784, 0.659, 0.294);  // #C8A84B
  const goldLight = rgb(0.957, 0.659, 0.145);  // #F4A825
  const navy      = rgb(0.102, 0.102, 0.180);  // #1A1A2E
  const white     = rgb(1, 1, 1);
  const black     = rgb(0, 0, 0);
  const grey      = rgb(0.588, 0.588, 0.588);
  const darkGrey  = rgb(0.400, 0.400, 0.400);
  const lightBg   = rgb(0.973, 0.969, 0.957);  // #F8F7F4
  const borderClr = rgb(0.878, 0.851, 0.800);  // #E0D9CC
  const green     = rgb(0.133, 0.773, 0.369);  // #22C55E

  // ══════════════════════════════════════════
  // GOLD DOUBLE BORDER
  // ══════════════════════════════════════════
  page.drawRectangle({ x: 10, y: 10, width: W - 20, height: H - 20, borderColor: gold, borderWidth: 2 });
  page.drawRectangle({ x: 14, y: 14, width: W - 28, height: H - 28, borderColor: gold, borderWidth: 0.5 });

  // ══════════════════════════════════════════
  // NAVY HEADER BAND  (top, 90pt tall)
  // pdf-lib Y is bottom-up: top of page = H
  // ══════════════════════════════════════════
  const headerH = 90;
  const headerY = H - 15 - headerH; // bottom-left Y of header rect
  page.drawRectangle({ x: 17, y: headerY, width: W - 34, height: headerH, color: navy });

  // Shield: gold outer circle, navy inner, gold "P" letter as icon
  const shX = 44;
  const shY = headerY + headerH / 2;
  page.drawCircle({ x: shX, y: shY, size: 15, color: goldLight });
  page.drawCircle({ x: shX, y: shY, size: 11, color: navy });
  page.drawText('P', { x: shX - 4, y: shY - 5, size: 12, font: fBold, color: goldLight });

  // "PENSHIP" + subtitle
  page.drawText('PENSHIP', { x: 68, y: shY + 5, size: 18, font: fBold, color: white });
  page.drawText('COPYRIGHT PROTECTION CERTIFICATE', { x: 68, y: shY - 10, size: 8, font: fReg, color: goldLight });

  // QR code — top-right corner of header
  const qrSize = 62;
  const qrX = W - 17 - qrSize - 8;
  const qrY = headerY + (headerH - qrSize) / 2;
  drawQRCode(page, `https://penship.in/verify?cert=${certificateId}`, qrX, qrY, qrSize);
  const scanLabelW = fBold.widthOfTextAtSize('SCAN TO VERIFY', 5);
  page.drawText('SCAN TO VERIFY', { x: qrX + (qrSize - scanLabelW) / 2, y: qrY - 9, size: 5, font: fBold, color: white });
  const urlLabelW = fReg.widthOfTextAtSize('penship.in/verify', 5);
  page.drawText('penship.in/verify', { x: qrX + (qrSize - urlLabelW) / 2, y: qrY - 16, size: 5, font: fReg, color: rgb(0.8, 0.8, 0.8) });

  // ══════════════════════════════════════════
  // CONTENT — flows downward from below header
  // ══════════════════════════════════════════
  let cY = headerY - 30; // current Y, decreasing as we go down

  // ── WORK TITLE ──
  page.drawText('WORK TITLE', { x: 40, y: cY, size: 7, font: fBold, color: grey });
  cY -= 14;
  const titleLines = wrapText(scriptTitle, fBold, 12, W - 80);
  for (const line of titleLines) {
    page.drawText(line, { x: 40, y: cY, size: 12, font: fBold, color: black });
    cY -= 15;
  }
  cY -= 6;

  // ── AUTHOR ──
  page.drawText('AUTHOR', { x: 40, y: cY, size: 7, font: fBold, color: grey });
  cY -= 13;
  page.drawText(author.substring(0, 80), { x: 40, y: cY, size: 10, font: fReg, color: black });
  cY -= 18;

  // ── PROTECTED ON ──
  page.drawText('PROTECTED ON', { x: 40, y: cY, size: 7, font: fBold, color: grey });
  cY -= 13;
  page.drawText(formattedDate, { x: 40, y: cY, size: 10, font: fReg, color: black });
  cY -= 28;

  // ══════════════════════════════════════════
  // CRYPTOGRAPHIC PROOF BOX
  // ══════════════════════════════════════════
  const bX  = 30;
  const bW  = W - 60;
  const bH  = 168;
  const bY  = cY - bH; // bottom of box

  page.drawRectangle({ x: bX, y: bY, width: bW, height: bH, color: lightBg, borderColor: borderClr, borderWidth: 0.8 });

  // Box header line + "CRYPTOGRAPHIC PROOF" label
  const bLabelY = bY + bH - 17;
  page.drawLine({ start: { x: bX + 10, y: bLabelY + 2 }, end: { x: bX + 24, y: bLabelY + 2 }, thickness: 1.2, color: gold });
  page.drawText('CRYPTOGRAPHIC PROOF', { x: bX + 28, y: bLabelY, size: 8, font: fBold, color: gold });

  // Use absolute Y positions for each row so rects never overlap labels.
  // bY = bottom of box, bH = box height, so top of box = bY + bH
  // bLabelY = bY + bH - 17  (the "CRYPTOGRAPHIC PROOF" gold heading)
  // Each row: labelY (text) → rectY = labelY - 20 (bottom of rect) → rect height 22 → top = rectY + 22
  // Gap between rows: 22 (rect height) + 4 (gap) + 8 (label height) = 34 per row

  const rowInnerW = bW - 28;
  const rowX      = bX + 14;
  const textX     = bX + 18;

  // ── Algorithm (no rect, just label + value on same line) ──
  const algY = bLabelY - 18;
  page.drawText('ALGORITHM', { x: rowX, y: algY, size: 6, font: fBold, color: grey });
  page.drawText('SHA-256 content hash  +  HMAC-SHA256 server signature', { x: rowX + 76, y: algY, size: 6.5, font: fReg, color: black });

  // ── Content Hash ──
  const hashLabelY = algY - 22;            // label sits here (clear of everything above)
  const hashRectY  = hashLabelY - 24;      // rect bottom = 24pt below label bottom → label fully clear
  page.drawText('CONTENT HASH (SHA-256)', { x: rowX, y: hashLabelY, size: 6, font: fBold, color: grey });
  page.drawRectangle({ x: rowX, y: hashRectY, width: rowInnerW, height: 22, color: white, borderColor: rgb(0.85, 0.85, 0.85), borderWidth: 0.4 });
  page.drawText(hash.substring(0, 44), { x: textX, y: hashRectY + 13, size: 6.5, font: fMono, color: black });
  page.drawText(hash.substring(44),    { x: textX, y: hashRectY + 4,  size: 6.5, font: fMono, color: black });

  // ── Timestamp ──
  const tsLabelY = hashRectY - 14;         // label below the hash rect with gap
  const tsRectY  = tsLabelY - 22;          // rect bottom well below label
  page.drawText('TIMESTAMP (UTC)', { x: rowX, y: tsLabelY, size: 6, font: fBold, color: grey });
  page.drawRectangle({ x: rowX, y: tsRectY, width: rowInnerW, height: 14, color: white, borderColor: rgb(0.85, 0.85, 0.85), borderWidth: 0.4 });
  page.drawText(timestampUtc, { x: textX, y: tsRectY + 4, size: 6.5, font: fMono, color: black });

  // ── Server Signature ──
  const sigLabelY = tsRectY - 14;          // label below timestamp rect with gap
  const sigRectY  = sigLabelY - 24;        // rect bottom well below label
  page.drawText('SERVER SIGNATURE (HMAC-SHA256)', { x: rowX, y: sigLabelY, size: 6, font: fBold, color: grey });
  page.drawRectangle({ x: rowX, y: sigRectY, width: rowInnerW, height: 22, color: white, borderColor: rgb(0.85, 0.85, 0.85), borderWidth: 0.4 });
  page.drawText(signature.substring(0, 44), { x: textX, y: sigRectY + 13, size: 6.5, font: fMono, color: black });
  page.drawText(signature.substring(44),    { x: textX, y: sigRectY + 4,  size: 6.5, font: fMono, color: black });

  cY = bY - 26;

  // ══════════════════════════════════════════
  // DIVIDER + LEGAL NOTICE
  // ══════════════════════════════════════════
  page.drawLine({ start: { x: 40, y: cY }, end: { x: W - 40, y: cY }, thickness: 0.4, color: borderClr });
  cY -= 18;

  const legalTitle = '— LEGAL NOTICE —';
  const ltW = fBold.widthOfTextAtSize(legalTitle, 8);
  page.drawText(legalTitle, { x: (W - ltW) / 2, y: cY, size: 8, font: fBold, color: gold });
  cY -= 16;

  const legalParagraphs = [
    'This certificate provides evidence that the above work existed in its current form on the specified date.',
    'The SHA-256 hash serves as a unique cryptographic fingerprint of the content.',
    '',
    'This record was cryptographically signed by Penship servers using HMAC-SHA256.',
    'Any modification to the document invalidates the signature and is mathematically provable.',
    'Verify authenticity at any time by scanning the QR code or visiting penship.in/verify.',
  ];

  for (const para of legalParagraphs) {
    if (!para) { cY -= 5; continue; }
    const wrapped = wrapText(para, fReg, 7, W - 100);
    for (const wl of wrapped) {
      const lw = fReg.widthOfTextAtSize(wl, 7);
      page.drawText(wl, { x: (W - lw) / 2, y: cY, size: 7, font: fReg, color: darkGrey });
      cY -= 11;
    }
  }

  // ══════════════════════════════════════════
  // "VERIFIED" STAMP — bottom-right
  // ══════════════════════════════════════════
  const stX = W - 72;
  const stY = 68;
  page.drawCircle({ x: stX, y: stY, size: 30, borderColor: green, borderWidth: 2 });
  page.drawCircle({ x: stX, y: stY, size: 25, borderColor: green, borderWidth: 0.5 });
  const pW  = fMonoBold.widthOfTextAtSize('PENSHIP',  7);
  const vW  = fMonoBold.widthOfTextAtSize('VERIFIED', 7);
  page.drawText('PENSHIP',  { x: stX - pW / 2, y: stY + 5,  size: 7, font: fMonoBold, color: green });
  page.drawText('VERIFIED', { x: stX - vW / 2, y: stY - 5, size: 7, font: fMonoBold, color: green });

  // ══════════════════════════════════════════
  // FOOTER BAND
  // ══════════════════════════════════════════
  const ftH = 44;
  const ftY = 15;
  page.drawRectangle({ x: 17, y: ftY, width: W - 34, height: ftH, color: lightBg });
  page.drawLine({ start: { x: 30, y: ftY + ftH }, end: { x: W - 30, y: ftY + ftH }, thickness: 0.4, color: borderClr });

  // Left
  page.drawText('Penship Copyright Protection System', { x: 30, y: ftY + 28, size: 6.5, font: fBold,  color: grey });
  page.drawText(`© ${new Date().getFullYear()} ${author} · All Rights Reserved`, { x: 30, y: ftY + 18, size: 6, font: fReg, color: grey });
  page.drawText('Generated by Penship · penship.in',   { x: 30, y: ftY + 8,  size: 6, font: fReg, color: grey });

  // Right — cert ID
  const cidLabel = 'Certificate ID';
  const cidLW = fReg.widthOfTextAtSize(cidLabel, 6);
  page.drawText(cidLabel, { x: W - 30 - cidLW, y: ftY + 28, size: 6, font: fReg, color: rgb(0.73, 0.73, 0.73) });

  const cidW = fMonoBold.widthOfTextAtSize(certificateId, 8.5);
  page.drawText(certificateId, { x: W - 30 - cidW, y: ftY + 17, size: 8.5, font: fMonoBold, color: darkGrey });

  const scanNote = 'Scan QR to verify authenticity';
  const snW = fReg.widthOfTextAtSize(scanNote, 5.5);
  page.drawText(scanNote, { x: W - 30 - snW, y: ftY + 8, size: 5.5, font: fReg, color: rgb(0.73, 0.73, 0.73) });

  // Embed cert ID in PDF metadata — metadata is NEVER compressed so it
  // is always readable as plain ASCII in the raw file bytes. This is what
  // Verify.tsx scans when a user uploads the certificate PDF.
  pdfDoc.setTitle(`Penship Copyright Certificate – ${scriptTitle}`);
  pdfDoc.setAuthor(author);
  pdfDoc.setSubject('Copyright Protection Certificate');
  pdfDoc.setKeywords([`PENSHIP_CERT_ID:${certificateId}`]);
  pdfDoc.setProducer('Penship – penship.in');
  pdfDoc.setCreator('Penship Copyright Protection System');

  return await pdfDoc.saveAsBase64();
}

// ─────────────────────────────────────────────
// BREVO EMAIL
// ─────────────────────────────────────────────
async function sendBrevoEmail(
  toEmail: string,
  title: string,
  author: string,
  formattedDate: string,
  hash: string,
  signature: string,
  certificateId: string,
  scriptPdfBase64: string,
  certificatePdfBase64: string,
  safeTitle: string,
): Promise<boolean> {
  const brevoApiKey = Deno.env.get('BREVO_API_KEY');
  if (!brevoApiKey) { console.error('BREVO_API_KEY not set'); return false; }

  const verifyUrl = `https://penship.in/verify?cert=${certificateId}`;

  const emailHtml = `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"/><title>Penship – Copyright Certificate</title></head>
<body style="margin:0;padding:0;background:#f5f6f8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,0.08);">
        <tr>
          <td style="background:linear-gradient(135deg,#f4a825,#e09616);padding:30px;text-align:center;color:#ffffff;">
            <img src="https://penship.in/assets/23135d8e408e11b083eca9b14a42faac4de3d36b-CqGaJPiw.png" alt="Penship Logo" width="200" style="display:block;margin:auto;"/>
            <h1 style="margin:12px 0 0;font-size:26px;">Penship</h1>
            <p style="margin:8px 0 0;font-size:14px;opacity:0.9;">Copyright Protection Certificate</p>
          </td>
        </tr>
        <tr>
          <td style="padding:32px;color:#111827;">
            <p style="font-size:16px;margin:0 0 16px;">Hello 👋</p>
            <p style="font-size:15px;line-height:1.6;margin:0 0 24px;">
              Your script <strong>"${title}"</strong> has been cryptographically signed and protected by Penship servers.
            </p>
            <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:20px;margin-bottom:24px;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr><td style="padding:6px 0;font-size:13px;color:#6b7280;width:140px;">Script Title</td><td style="padding:6px 0;font-size:13px;color:#111827;font-weight:600;">${title}</td></tr>
                <tr><td style="padding:6px 0;font-size:13px;color:#6b7280;">Author</td><td style="padding:6px 0;font-size:13px;color:#111827;">${author}</td></tr>
                <tr><td style="padding:6px 0;font-size:13px;color:#6b7280;">Protected On</td><td style="padding:6px 0;font-size:13px;color:#111827;">${formattedDate}</td></tr>
                <tr><td style="padding:6px 0;font-size:13px;color:#6b7280;vertical-align:top;">SHA-256 Hash</td><td style="padding:6px 0;font-size:11px;color:#111827;font-family:monospace;word-break:break-all;">${hash}</td></tr>
                <tr><td style="padding:6px 0;font-size:13px;color:#6b7280;vertical-align:top;">Certificate ID</td><td style="padding:6px 0;font-size:11px;color:#111827;font-family:monospace;">${certificateId}</td></tr>
              </table>
            </div>
            <div style="background:#fef3c7;border-left:4px solid #f59e0b;padding:14px;border-radius:6px;margin-bottom:24px;">
              <strong>📎 Attached Files:</strong>
              <ul style="margin:8px 0 0;padding-left:20px;font-size:14px;color:#92400e;">
                <li><strong>${safeTitle}.pdf</strong> — Your original script PDF</li>
                <li><strong>${safeTitle}_certificate.pdf</strong> — Signed copyright certificate with QR code</li>
              </ul>
            </div>
            <div style="background:#f0fdf4;border-left:4px solid #22c55e;padding:14px;border-radius:6px;margin-bottom:24px;">
              <strong>🔍 Verify anytime:</strong>
              <p style="margin:8px 0 0;font-size:14px;color:#166534;">
                Scan the QR code on your certificate or visit:<br/>
                <a href="${verifyUrl}" style="color:#16a34a;">${verifyUrl}</a>
              </p>
            </div>
            <p style="font-size:13px;color:#6b7280;background:#f8f7f4;padding:12px;border-radius:6px;line-height:1.6;">
              🔐 <strong>This record was cryptographically signed by Penship servers.</strong><br/>
              The HMAC-SHA256 signature ensures any tampering is mathematically detectable.
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding:20px;text-align:center;font-size:13px;color:#6b7280;">
            © 2026 Penship – Professional Screenplay Writing<br/>This is an automated message. Please do not reply.
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  const payload = {
    sender: { name: 'Penship', email: 'noreply@penship.in' },
    to: [{ email: toEmail }],
    subject: `Copyright Certificate – ${title}`,
    htmlContent: emailHtml,
    attachment: [
      { name: `${safeTitle}.pdf`,             content: scriptPdfBase64 },
      { name: `${safeTitle}_certificate.pdf`, content: certificatePdfBase64 },
    ],
  };

  try {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: { 'accept': 'application/json', 'api-key': brevoApiKey, 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      console.error('Brevo error:', await response.text());
      return false;
    }
    console.log('Email sent to:', toEmail);
    return true;
  } catch (err) {
    console.error('Brevo fetch error:', err);
    return false;
  }
}

// ─────────────────────────────────────────────
// MAIN HANDLER
// ─────────────────────────────────────────────
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  const url = new URL(req.url);
  const pathParts = url.pathname.split('/').filter(Boolean);

  // ── GET /verify/:certId  (PUBLIC — no auth) ──
  // Must be checked BEFORE the authenticated GET branch.
  if (req.method === 'GET' && pathParts.includes('verify')) {
    const certificateId = pathParts[pathParts.length - 1];
    if (!certificateId || certificateId === 'verify') {
      return new Response(JSON.stringify({ error: 'Certificate ID required' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const { data, error } = await supabase
      .from('copyright_certificates')
      .select('*')
      .eq('certificate_id', certificateId)
      .single();

    if (error || !data) {
      return new Response(JSON.stringify({ valid: false, reason: 'Certificate not found.' }), {
        status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const isValid = await verifyHmacSignature(data.hash, data.timestamp_utc, data.signature);
    const formattedDate = new Date(data.created_at).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric',
      hour: '2-digit', minute: '2-digit', timeZoneName: 'short',
    });

    return new Response(JSON.stringify({
      valid: isValid,
      reason: isValid ? 'Signature verified.' : 'Signature mismatch.',
      certificateId: data.certificate_id,
      title: data.title,
      author: data.author,
      hash: data.hash,
      timestampUtc: data.timestamp_utc,
      signature: data.signature,
      formattedDate,
    }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }

  // ── GET /:scriptId  (AUTHENTICATED — load existing cert) ──
  // else if ensures the verify branch above is mutually exclusive
  else if (req.method === 'GET') {
    const authResult = await validateAuth(req);
    if (!authResult.valid) {
      return new Response(JSON.stringify({ error: authResult.error }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const scriptId = pathParts[pathParts.length - 1];
    const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const { data, error } = await supabase
      .from('copyright_certificates')
      .select('*')
      .eq('script_id', scriptId)
      .eq('user_id', authResult.userId)
      .single();

    if (error || !data) {
      return new Response(JSON.stringify({ exists: false }), {
        status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const formattedDate = new Date(data.created_at).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric',
      hour: '2-digit', minute: '2-digit', timeZoneName: 'short',
    });

    return new Response(JSON.stringify({
      exists: true,
      hash: data.hash,
      formattedDate,
      author: data.author,
      title: data.title,
      timestamp: data.created_at,
      timestampUtc: data.timestamp_utc,
      signature: data.signature,
      certificateId: data.certificate_id,
      emailSentTo: data.email,
    }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }

  // ── POST  (AUTHENTICATED — generate new certificate) ──
  else if (req.method === 'POST') {
    const authResult = await validateAuth(req);
    if (!authResult.valid) {
      return new Response(JSON.stringify({ error: authResult.error }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    try {
      const body = await req.json();
      const { title, author, scriptId, hash, scriptPdfBase64 } = body;

      if (!title || !hash || !scriptPdfBase64) {
        return new Response(JSON.stringify({ error: 'Missing required fields: title, hash, scriptPdfBase64' }), {
          status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const now = new Date();
      const timestampUtc = now.toISOString();
      const formattedDate = now.toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric',
        hour: '2-digit', minute: '2-digit', timeZoneName: 'short',
      });

      const resolvedAuthor = author || authResult.email || 'Unknown';
      const userEmail      = authResult.email || '';
      const safeTitle      = title.replace(/[^a-zA-Z0-9]/g, '_');

      // 1. HMAC sign
      const signature     = await generateHmacSignature(hash, timestampUtc);
      const certificateId = signature.substring(0, 16).toUpperCase();

      // 2. Build beautiful cert PDF on server (pdf-lib, no browser globals)
      const certificatePdfBase64 = await buildCertificatePdfBase64(
        title, resolvedAuthor, formattedDate,
        hash, timestampUtc, signature, certificateId,
      );

      // 3. Persist (replace any old cert for this script)
      const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
      await supabase.from('copyright_certificates').delete()
        .eq('script_id', scriptId).eq('user_id', authResult.userId);

      const { error: insertError } = await supabase.from('copyright_certificates').insert({
        script_id:     scriptId,
        user_id:       authResult.userId,
        title,
        hash,
        author:        resolvedAuthor,
        email:         userEmail,
        timestamp_utc: timestampUtc,
        signature,
        certificate_id: certificateId,
        created_at:    timestampUtc,
      });
      if (insertError) throw new Error('DB insert failed: ' + insertError.message);

      // 4. Email both real PDFs
      const emailSent = await sendBrevoEmail(
        userEmail, title, resolvedAuthor, formattedDate,
        hash, signature, certificateId,
        scriptPdfBase64,      // real script PDF from client
        certificatePdfBase64, // beautiful cert PDF built here on server
        safeTitle,
      );

      // 5. Return cert PDF so client can offer in-session download
      return new Response(JSON.stringify({
        success: true,
        hash,
        signature,
        certificateId,
        formattedDate,
        timestampUtc,
        author:           resolvedAuthor,
        timestamp:        timestampUtc,
        certificatePdfBase64,
        emailSent,
        emailSentTo:      userEmail,
      }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    } catch (err) {
      console.error('Certificate generation error:', err);
      return new Response(JSON.stringify({ error: 'Failed to generate certificate', details: String(err) }), {
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
  }

  return new Response(JSON.stringify({ error: 'Method not allowed' }), {
    status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
});