
import axios from 'axios';
import { ApiService, SizeResult } from './ApiService';

export class CratesService implements ApiService {
  private static BASE_URL = 'https://crates.io/api/v1/crates';

  async getPackageSize(name: string, version?: string): Promise<SizeResult> {
    try {
      // 1. Fetch crate metadata (includes recent versions)
      const response = await axios.get(`${CratesService.BASE_URL}/${name}`, {
        headers: { 'User-Agent': 'VSCode-Dependency-Size-Lens' },
        timeout: 5000
      });

      const versions = response.data.versions;
      const maxVersion = response.data.crate.max_version;

      let targetVersion = version;
      // Clean up semver range characters for simple matching
      if (targetVersion) {
        targetVersion = targetVersion.replace(/[\^~]/g, '');
      }

      let matchedVersionObj = null;

      if (targetVersion) {
         // Try exact match in the returned list
         matchedVersionObj = versions.find((v: any) => v.num === targetVersion);

         if (!matchedVersionObj) {
             // Try fetching specific version directly
             try {
               const vResponse = await axios.get(`${CratesService.BASE_URL}/${name}/${targetVersion}`, {
                 headers: { 'User-Agent': 'VSCode-Dependency-Size-Lens' },
                  timeout: 5000
               });
               if (vResponse.data && vResponse.data.version) {
                 matchedVersionObj = vResponse.data.version;
               }
             } catch (e) {
               // Ignore and fallback to max_version
             }
         }
      }

      if (!matchedVersionObj) {
        // Fallback to max_version
        matchedVersionObj = versions.find((v: any) => v.num === maxVersion);
      }

      if (!matchedVersionObj && versions.length > 0) {
        matchedVersionObj = versions[0];
      }

      if (!matchedVersionObj) {
         throw new Error('No version found');
      }

      return {
        size: matchedVersionObj.crate_size || 0,
        gzip: matchedVersionObj.crate_size || 0,
        dependencySizes: []
      };

    } catch (error: any) {
       if (error.response && error.response.status === 404) {
        throw new Error(`Crate ${name} not found`);
      }
      throw new Error(`Failed to fetch size for ${name}: ${error.message}`);
    }
  }
}
