import fs from 'fs-extra';
import { BundleStats } from './types';

interface WebpackAsset {
  name: string;
  size: number;
}

interface SizeLimitAsset {
  name: string;
  size: number | string;
}

export async function parseStats(filePath: string): Promise<BundleStats> {
  if (!filePath) {
    throw new Error('File path is required');
  }

  try {
    const content = await fs.readFile(filePath, 'utf-8');
    const json = JSON.parse(content);

    // Webpack format
    if (json.assets && Array.isArray(json.assets)) {
      return {
        assets: json.assets.map((a: WebpackAsset) => ({
          name: a.name,
          size: a.size,
        })),
      };
    }

    // Size-limit format (Array)
    if (Array.isArray(json)) {
      return {
        assets: json.map((a: SizeLimitAsset) => ({
          name: a.name,
          size: typeof a.size === 'string' ? parseInt(a.size, 10) : a.size,
        })),
      };
    }

    throw new Error('Unknown stats format: Missing "assets" array or not an array');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      throw new Error(`File not found: ${filePath}`);
    }
    throw error;
  }
}
