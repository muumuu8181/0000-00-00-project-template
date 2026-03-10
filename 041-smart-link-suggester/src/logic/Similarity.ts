export class Similarity {
  static cosine(vecA: Map<string, number>, vecB: Map<string, number>): number {
    let dotProduct = 0;

    // Dot product optimization: iterate over smaller vector
    const [smaller, larger] = vecA.size < vecB.size ? [vecA, vecB] : [vecB, vecA];

    for (const [term, valSmall] of smaller) {
      const valLarge = larger.get(term);
      if (valLarge !== undefined) {
        dotProduct += valSmall * valLarge;
      }
    }

    // Norm calculation must be separate and correct for each vector
    let normA = 0;
    for (const val of vecA.values()) {
      normA += val * val;
    }

    let normB = 0;
    for (const val of vecB.values()) {
      normB += val * val;
    }

    if (normA === 0 || normB === 0) return 0;

    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }
}
