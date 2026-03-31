
import axios from 'axios';
import { ApiService, SizeResult } from './ApiService';

export class BundlePhobiaService implements ApiService {
  private static BASE_URL = 'https://bundlephobia.com/api/size';

  async getPackageSize(name: string, version?: string): Promise<SizeResult> {
    try {
      // If version is provided, append it. If not, bundlephobia defaults to latest.
      // However, usually we want to respect the semver range, but bundlephobia takes explicit version or tag.
      // For simplicity, if version is a valid semver, we try to use it, but semver ranges like ^1.0.0 might not work directly
      // unless resolved. Bundlephobia resolves some ranges.
      const query = version ? `${name}@${version}` : name;
      const response = await axios.get(`${BundlePhobiaService.BASE_URL}?package=${encodeURIComponent(query)}`, {
        headers: {
          'User-Agent': 'VSCode-Dependency-Size-Lens',
          'X-Bundlephobia-User': 'VSCode-Dependency-Size-Lens'
        },
        timeout: 5000
      });

      return {
        size: response.data.size,
        gzip: response.data.gzip,
        dependencySizes: response.data.dependencySizes
      };
    } catch (error: any) {
      if (error.response && error.response.status === 404) {
        throw new Error(`Package ${name} not found`);
      }
      // Bundlephobia often returns 500 for build errors
      if (error.response && error.response.data && error.response.data.error) {
         throw new Error(`Bundlephobia error for ${name}: ${error.response.data.error.message || error.response.data.error}`);
      }
      throw new Error(`Failed to fetch size for ${name}: ${error.message}`);
    }
  }
}
