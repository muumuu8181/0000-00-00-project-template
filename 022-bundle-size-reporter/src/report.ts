import { ComparisonResult, ReportConfig } from './types';

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(Math.abs(bytes)) / Math.log(k));
  // Check if i is out of bounds or NaN (shouldn't happen with abs check but safe to guard)
  if (i < 0) return bytes + ' B';
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function generateReport(results: ComparisonResult[], config: ReportConfig = {}): string {
  let markdown = '## Bundle Size Report\n\n';

  const totalBase = results.reduce((sum, r) => sum + r.baseSize, 0);
  const totalCurrent = results.reduce((sum, r) => sum + r.currentSize, 0);
  const totalDiff = totalCurrent - totalBase;
  const totalDiffPercentage = totalBase === 0 ? (totalCurrent > 0 ? 100 : 0) : (totalDiff / totalBase) * 100;

  // Check thresholds
  let status = '✅ Pass';

  if (config.thresholdBytes && totalDiff > config.thresholdBytes) {
    status = '❌ Fail (Size Limit Exceeded)';
  } else if (config.thresholdPercentage && totalDiffPercentage > config.thresholdPercentage) {
    status = '❌ Fail (Percentage Limit Exceeded)';
  }

  markdown += `**Status:** ${status}\n\n`;

  // High-level summary
  markdown += `| Metric | Base | Current | Diff |\n`;
  markdown += `| :--- | :--- | :--- | :--- |\n`;
  markdown += `| Total Size | ${formatBytes(totalBase)} | ${formatBytes(totalCurrent)} | ${totalDiff > 0 ? '+' : ''}${formatBytes(totalDiff)} (${totalDiffPercentage.toFixed(2)}%) |\n\n`;

  // Detailed breakdown
  markdown += `<details>\n<summary>Detailed Breakdown</summary>\n\n`;
  markdown += `| Asset | Size | Diff | Status |\n`;
  markdown += `| :--- | :--- | :--- | :--- |\n`;

  // Sort by biggest increase first
  const sortedResults = [...results].sort((a, b) => b.diff - a.diff);

  sortedResults.forEach((r) => {
    let fileStatus = '';
    if (r.isNew) fileStatus = '🆕 New';
    else if (r.isDeleted) fileStatus = '🗑️ Deleted';
    else if (r.diff > 0) fileStatus = '🔺 Increase';
    else if (r.diff < 0) fileStatus = '✅ Decrease';
    else fileStatus = '➖ No Change';

    // Highlight large increases
    const diffStr = `${r.diff > 0 ? '+' : ''}${formatBytes(r.diff)}`;

    markdown += `| ${r.assetName} | ${formatBytes(r.currentSize)} | ${diffStr} | ${fileStatus} |\n`;
  });

  markdown += `\n</details>\n`;

  return markdown;
}
