export function formatBytes(bytes: number, decimals: number = 2): string {
  if (bytes === 0) return '0 B';

  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

export function generateSparkline(data: number[], max: number = 100): string {
  if (data.length === 0) return '';

  const blocks = [' ', '▂', '▃', '▄', '▅', '▆', '▇', '█'];
  const step = max / (blocks.length - 1);

  return data
    .map((v) => {
      const index = Math.min(Math.floor(v / step), blocks.length - 1);
      return blocks[Math.max(0, index)];
    })
    .join('');
}
