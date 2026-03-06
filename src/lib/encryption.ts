/**
 * Encryption utility - passphrase feature removed
 * Keeping only the SHA-256 hashing for copyright certificates
 */

// Convert ArrayBuffer to Base64 string
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export interface EncryptedData {
  ciphertext: string;
  iv: string;
  authTag: string;
}

// Calculate encrypted content size for display (kept for backward compatibility)
export function getEncryptedSize(ciphertext: string): string {
  const bytes = (ciphertext.length * 3) / 4; // Base64 to bytes approximation
  if (bytes < 1024) return `${bytes.toFixed(0)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
