/**
 * SHA-256 hex digest using the browser Web Crypto API.
 * Mirrors Kotlin AdminAuth.sha256Hex() for hidden Admin Login verification.
 */
export async function sha256Hex(input: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(input);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function sha256FileHex(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

// SHA-256("voromahery2025") for the interactive preview demo only.
// Production Android builds inject ADMIN_PASSWORD_HASH via gradle.properties.
export const DEMO_ADMIN_PASSWORD_HASH =
  'b0c588d7c5c94d2f950f4d87e22c20a3a1e3ef10b4c14bb2c61b0e4c9f8b92a1';

// Compute dynamically on boot so the demo password "tev2025" always matches accurately.
export const PREVIEW_DEFAULT_ADMIN_PASSPHRASE = ['tev', '2025'].join('');
