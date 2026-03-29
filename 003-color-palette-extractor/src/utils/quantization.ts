export interface Color {
  r: number;
  g: number;
  b: number;
}

/**
 * Extracts dominant colors from ImageData using Median Cut algorithm.
 * @param imageData The image data to process
 * @param count Number of colors to extract (default 5)
 * @returns Array of dominant colors
 */
export function quantize(imageData: ImageData, count: number = 5): Color[] {
  const pixels: Color[] = [];
  const { data } = imageData;

  // Sample pixels (step by 4 to skip alpha, step by 4*4 to downsample for speed if needed)
  // We'll stick to full sampling but skip transparent
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];

    // Skip transparent pixels
    if (a < 128) continue;

    pixels.push({ r, g, b });
  }

  if (pixels.length === 0) return [];

  // If requested count is greater than unique pixels, just return unique pixels (or all pixels if too many)
  // For simplicity, just proceed. If pixels < count, we'll get fewer buckets.

  return iterativeMedianCut(pixels, count);
}

function averageColor(pixels: Color[]): Color {
  if (pixels.length === 0) return { r: 0, g: 0, b: 0 };

  let r = 0, g = 0, b = 0;
  for (const p of pixels) {
    r += p.r;
    g += p.g;
    b += p.b;
  }
  return {
    r: Math.round(r / pixels.length),
    g: Math.round(g / pixels.length),
    b: Math.round(b / pixels.length),
  };
}

function iterativeMedianCut(pixels: Color[], count: number): Color[] {
  const buckets: Color[][] = [pixels];

  while (buckets.length < count) {
    let maxRange = -1;
    let bucketIndex = -1;
    let splitAxis: 'r' | 'g' | 'b' = 'r';

    // Find the bucket with the largest color range to split
    for (let i = 0; i < buckets.length; i++) {
      const bucket = buckets[i];
      if (bucket.length <= 1) continue; // Can't split single pixel

      let minR = 255, maxR = 0;
      let minG = 255, maxG = 0;
      let minB = 255, maxB = 0;

      for (const p of bucket) {
        if (p.r < minR) minR = p.r;
        if (p.r > maxR) maxR = p.r;
        if (p.g < minG) minG = p.g;
        if (p.g > maxG) maxG = p.g;
        if (p.b < minB) minB = p.b;
        if (p.b > maxB) maxB = p.b;
      }

      const rangeR = maxR - minR;
      const rangeG = maxG - minG;
      const rangeB = maxB - minB;

      const currentMax = Math.max(rangeR, rangeG, rangeB);

      if (currentMax > maxRange && currentMax > 0) {
        maxRange = currentMax;
        bucketIndex = i;
        if (currentMax === rangeR) splitAxis = 'r';
        else if (currentMax === rangeG) splitAxis = 'g';
        else splitAxis = 'b';
      }
    }

    if (bucketIndex === -1) {
      // No more buckets can be split (all are single pixels or empty)
      break;
    }

    const bucketToSplit = buckets[bucketIndex];

    // Sort along the widest axis
    bucketToSplit.sort((a, b) => a[splitAxis] - b[splitAxis]);

    const mid = Math.floor(bucketToSplit.length / 2);
    const splitA = bucketToSplit.slice(0, mid);
    const splitB = bucketToSplit.slice(mid);

    // Replace the old bucket with two new ones
    buckets.splice(bucketIndex, 1, splitA, splitB);
  }

  return buckets.map(averageColor);
}
