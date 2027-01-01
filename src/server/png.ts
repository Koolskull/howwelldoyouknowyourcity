export function readPngInfo(bytes: Uint8Array): { width: number; height: number; colorType: number } | null {
  const signature = [137, 80, 78, 71, 13, 10, 26, 10];
  if (bytes.length < 29) return null;
  for (let i = 0; i < signature.length; i++) {
    if (bytes[i] !== signature[i]) return null;
  }
  const type = String.fromCharCode(bytes[12]!, bytes[13]!, bytes[14]!, bytes[15]!);
  if (type !== "IHDR") return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return {
    width: view.getUint32(16),
    height: view.getUint32(20),
    colorType: bytes[25]!,
  };
}

export function artworkError(bytes: Uint8Array): string | null {
  if (bytes.byteLength > 8_000_000) return "PNG is over 8 MB.";
  const info = readPngInfo(bytes);
  if (!info) return "File must be a PNG.";
  if (info.colorType !== 4 && info.colorType !== 6) return "PNG needs a transparent ground.";
  if (info.width < 800 || info.height < 800 || info.width > 4096 || info.height > 4096) {
    return "PNG should be at least 800 px and at most 4096 px. 1600 by 900 is the target.";
  }
  return null;
}
