
import axios from 'axios';
import { ApiService, SizeResult } from './ApiService';

export class PypiService implements ApiService {
  private static BASE_URL = 'https://pypi.org/pypi';

  async getPackageSize(name: string, version?: string): Promise<SizeResult> {
    try {
      const url = version
        ? `${PypiService.BASE_URL}/${name}/${version}/json`
        : `${PypiService.BASE_URL}/${name}/json`;

      const response = await axios.get(url, { timeout: 5000 });
      const urls = response.data.urls;

      if (!urls || urls.length === 0) {
        // Fallback to info.size if available (rarely) or just 0
        return { size: 0, gzip: 0 };
      }

      // Prefer bdist_wheel, then sdist
      const wheel = urls.find((u: any) => u.packagetype === 'bdist_wheel');
      const sdist = urls.find((u: any) => u.packagetype === 'sdist');

      const target = wheel || sdist || urls[0];

      return {
        size: target.size,
        gzip: target.size, // PyPI distributions are usually compressed
        dependencySizes: []
      };
    } catch (error: any) {
      if (error.response && error.response.status === 404) {
        throw new Error(`Package ${name} not found`);
      }
      throw new Error(`Failed to fetch size for ${name}: ${error.message}`);
    }
  }
}
