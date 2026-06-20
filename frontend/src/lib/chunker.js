import { generateId } from './utils';

const CHUNK_WORD_LIMIT = 400; // max words per chunk before forced split

// Patterns that strongly suggest a section heading
const HEADING_PATTERNS = [
  /^#{1,4}\s/,                          // Markdown headings
  /^[A-Z][A-Z\s\d\-]{4,}:?\s*$/,        // ALL CAPS lines
  /^\d+[\.\)]\s+[A-Z]/,                 // "1. Introduction" style
  /^(Section|Chapter|Part|Step|Phase|Procedure|Policy|Purpose|Scope|Objective|Background|Overview|Introduction|Responsibilities|Process|Workflow|Escalation|Approval|Reference|Definition|Appendix|Summary|Review|Contact)/i,
];

function isHeading(line) {
  return HEADING_PATTERNS.some((re) => re.test(line.trim()));
}

/**
 * Splits document text into semantic chunks, preserving heading and page metadata.
 *
 * @param {string}  text       - Raw extracted text
 * @param {string}  fileName   - Original file name
 * @param {object}  metadata   - { sopType, department, version }
 * @returns {Array}  chunks
 */
export function chunkDocument(text, fileName, metadata) {
  const lines = text.split('\n');
  const chunks = [];

  let currentLines = [];
  let currentHeading = 'Introduction';
  let pageNumber = 1;
  let linesSinceLastPage = 0;
  const LINES_PER_PAGE = 45; // heuristic

  const flush = () => {
    const body = currentLines.join('\n').trim();
    if (body.length > 60) {
      chunks.push({
        id: generateId(),
        text: body,
        heading: currentHeading,
        pageNumber,
        fileName,
        ...metadata,
        wordCount: body.split(/\s+/).length,
      });
    }
    currentLines = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    // Page tracking heuristic
    linesSinceLastPage++;
    if (linesSinceLastPage >= LINES_PER_PAGE) {
      pageNumber++;
      linesSinceLastPage = 0;
    }
    // Explicit page markers
    if (/^-+\s*page\s+\d+\s*-+$/i.test(line) || /^\[page\s+\d+\]/i.test(line)) {
      const m = line.match(/\d+/);
      if (m) pageNumber = parseInt(m[0], 10);
      continue;
    }

    if (!line) continue; // skip blank lines (they're already acting as separators)

    if (isHeading(line) && currentLines.length > 0) {
      flush();
      currentHeading = line.replace(/^#+\s*/, '').replace(/:$/, '').trim();
    } else if (isHeading(line)) {
      currentHeading = line.replace(/^#+\s*/, '').replace(/:$/, '').trim();
    }

    currentLines.push(line);

    // Size-based forced split
    const wordCount = currentLines.join(' ').split(/\s+/).length;
    if (wordCount >= CHUNK_WORD_LIMIT) {
      flush();
    }
  }

  flush(); // remaining content
  return chunks;
}
