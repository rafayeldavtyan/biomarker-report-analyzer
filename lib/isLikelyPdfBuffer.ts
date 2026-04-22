export function isLikelyPdfBuffer(buf: Buffer): boolean {
  if (buf.length < 5) return false;

  const scan = buf.subarray(0, Math.min(1024, buf.length));

  return scan.indexOf(Buffer.from("%PDF-")) !== -1;
}
