// Unicode block characters for sparklines:
//   (U+2581) -> █ (U+2588)
const SPARKS = [" ", "▂", "▃", "▄", "▅", "▆", "▇", "█"];

export function generateSparkline(data: number[], max: number = 100): string {
  if (data.length === 0) return "";

  // If data length is 1, just return the single char
  if (data.length === 1) {
    const val = Math.max(0, Math.min(data[0], max));
    const index = Math.floor((val / max) * (SPARKS.length - 1));
    return SPARKS[index];
  }

  // Calculate scaling based on max value (usually 100 for percentages)
  return data
    .map((val) => {
      // Clamp value between 0 and max
      const clamped = Math.max(0, Math.min(val, max));
      // Map to SPARKS index
      // Avoid division by zero if max is 0 (though unlikely for percentages)
      const index = Math.floor((clamped / max) * (SPARKS.length - 1));
      return SPARKS[index];
    })
    .join("");
}
