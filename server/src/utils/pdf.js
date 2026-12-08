const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;

function cleanText(value) {
  return String(value ?? '')
    .replace(/[^\x00-\xFF]/gu, '?')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function wrapLine(value, maxLength) {
  const words = String(value).split(/\s+/).filter(Boolean);
  if (!words.length) return [''];
  const lines = [];
  let line = '';
  const chunks = words.flatMap((word) => word.length > maxLength
    ? word.match(new RegExp(`.{1,${maxLength}}`, 'g'))
    : [word]);
  for (const word of chunks) {
    if (!line) line = word;
    else if (`${line} ${word}`.length <= maxLength) line += ` ${word}`;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function textToPdf(text, options = {}) {
  const fontSize = Math.max(8, Math.min(14, Number(options.fontSize) || 10));
  const leading = fontSize + 4;
  const rawLines = String(text ?? '').replace(/\r\n?/g, '\n').split('\n');
  const lines = rawLines.flatMap((line) => wrapLine(line, 95));
  const pages = [];
  for (let index = 0; index < lines.length || index === 0; index += 48) {
    pages.push(lines.slice(index, index + 48));
    if (!lines.length) break;
  }

  const objects = new Map();
  const pageRefs = [];
  let nextId = 4;
  const pageData = pages.map((pageLines) => {
    const contentId = nextId++;
    const pageId = nextId++;
    pageRefs.push(`${pageId} 0 R`);
    const commands = [
      'BT',
      `/F1 ${fontSize} Tf`,
      `50 ${PAGE_HEIGHT - 54} Td`,
      `${leading} TL`,
      ...pageLines.map((line, index) => `${index ? 'T* ' : ''}(${cleanText(line)}) Tj`),
      'ET'
    ].join('\n');
    objects.set(contentId, `<< /Length ${Buffer.byteLength(commands, 'latin1')} >>\nstream\n${commands}\nendstream`);
    objects.set(pageId, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentId} 0 R >>`);
    return pageId;
  });
  objects.set(1, '<< /Type /Catalog /Pages 2 0 R >>');
  objects.set(2, `<< /Type /Pages /Kids [${pageRefs.join(' ')}] /Count ${pageData.length} >>`);
  objects.set(3, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (let id = 1; id < nextId; id += 1) {
    offsets[id] = Buffer.byteLength(pdf, 'latin1');
    pdf += `${id} 0 obj\n${objects.get(id)}\nendobj\n`;
  }
  const xrefOffset = Buffer.byteLength(pdf, 'latin1');
  pdf += `xref\r\n0 ${nextId}\r\n0000000000 65535 f\r\n`;
  for (let id = 1; id < nextId; id += 1) pdf += `${String(offsets[id]).padStart(10, '0')} 00000 n\r\n`;
  pdf += `trailer\n<< /Size ${nextId} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  const output = Buffer.alloc(Buffer.byteLength(pdf, 'latin1'));
  output.write(pdf, 0, 'latin1');
  return output;
}
