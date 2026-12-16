const MAX_PDF_SIZE = 30 * 1024 * 1024;
const PDF_SIGNATURE = [0x25, 0x50, 0x44, 0x46, 0x2d];

export async function validatePdfFile(file: File): Promise<string | null> {
  if (file.size === 0) return 'Le fichier est vide.';
  if (file.size > MAX_PDF_SIZE) return 'Le fichier ne doit pas dépasser 30 Mo.';

  const signature = new Uint8Array(await file.slice(0, PDF_SIGNATURE.length).arrayBuffer());
  if (!PDF_SIGNATURE.every((byte, index) => signature[index] === byte)) {
    return 'Le fichier ne semble pas être un PDF valide.';
  }
  return null;
}
