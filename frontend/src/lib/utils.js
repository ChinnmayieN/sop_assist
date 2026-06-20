export function generateId() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function formatDate(d) {
  return new Date(d).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  });
}

export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Send the file to the backend /api/extract endpoint.
 * The backend uses pdf-parse (for PDFs) and mammoth (for DOCX)
 * which correctly handle font encoding, ligatures, and spacing —
 * unlike the old browser-side byte scanner which merged words together.
 */
export async function extractTextFromFile(file) {
  const ext = file.name.split('.').pop().toLowerCase();
  if (!['pdf', 'docx', 'txt'].includes(ext)) {
    throw new Error(`Unsupported file type: .${ext}`);
  }

  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch('/api/extract', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `Extraction failed: ${response.status}`);
  }

  const data = await response.json();

  if (!data.text || data.text.trim().length < 50) {
    throw new Error(`Could not extract readable text from "${file.name}". Make sure it is not a scanned image-only PDF.`);
  }

  return data.text;
}