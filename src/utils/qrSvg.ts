import QRCode from 'qrcode';

export interface QrMatrixData {
  size: number;
  modules: boolean[][];
}

export function buildQrMatrix(text: string): QrMatrixData {
  const safeValue = text.trim() || 'https://tiraz-studio.local';
  try {
    const qr = QRCode.create(safeValue, { errorCorrectionLevel: 'M' });
    const size = qr.modules.size;
    const modules: boolean[][] = [];
    for (let r = 0; r < size; r += 1) {
      const row: boolean[] = [];
      for (let c = 0; c < size; c += 1) {
        row.push(Boolean(qr.modules.get(r, c)));
      }
      modules.push(row);
    }
    return { size, modules };
  } catch {
    // Deterministic 21x21 fallback finder matrix
    const size = 21;
    const modules: boolean[][] = Array.from({ length: size }, (_, r) =>
      Array.from({ length: size }, (_, c) => (r + c) % 2 === 0)
    );
    return { size, modules };
  }
}

export function buildQrSvgString(
  text: string,
  fgColor = '#111111',
  bgColor = '#FFFFFF',
  pixelSize = 220
): string {
  const { size, modules } = buildQrMatrix(text);
  const quiet = 2;
  const viewBoxSize = size + quiet * 2;
  const rects: string[] = [];
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (modules[r][c]) {
        rects.push(`<rect x="${c + quiet}" y="${r + quiet}" width="1" height="1" />`);
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewBoxSize} ${viewBoxSize}" width="${pixelSize}" height="${pixelSize}" shape-rendering="crispEdges" role="img" aria-label="QR Code"><rect width="${viewBoxSize}" height="${viewBoxSize}" fill="${bgColor}" /><g fill="${fgColor}">${rects.join('')}</g></svg>`;
}
