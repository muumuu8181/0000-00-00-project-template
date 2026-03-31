
import assert from 'assert';
import sinon from 'sinon';
import axios from 'axios';
import { BundlePhobiaService } from '../../src/services/BundlePhobiaService';
import { PypiService } from '../../src/services/PypiService';
import { CratesService } from '../../src/services/CratesService';

describe('API Services', () => {
  let axiosGetStub: sinon.SinonStub;

  beforeEach(() => {
    axiosGetStub = sinon.stub(axios, 'get');
  });

  afterEach(() => {
    sinon.restore();
  });

  describe('BundlePhobiaService', () => {
    it('should return size on success', async () => {
      axiosGetStub.resolves({
        data: { size: 1024, gzip: 500, dependencySizes: [] }
      });
      const service = new BundlePhobiaService();
      const result = await service.getPackageSize('react', '17.0.2');
      assert.strictEqual(result.size, 1024);
      assert.strictEqual(result.gzip, 500);
    });

    it('should throw error on failure', async () => {
      axiosGetStub.rejects(new Error('Network error'));
      const service = new BundlePhobiaService();
      await assert.rejects(service.getPackageSize('react'), /Network error/);
    });
  });

  describe('PypiService', () => {
    it('should return wheel size if available', async () => {
      axiosGetStub.resolves({
        data: {
          urls: [
            { packagetype: 'sdist', size: 2000 },
            { packagetype: 'bdist_wheel', size: 1000 }
          ]
        }
      });
      const service = new PypiService();
      const result = await service.getPackageSize('requests');
      assert.strictEqual(result.size, 1000);
    });
  });

  describe('CratesService', () => {
    it('should use provided version if found in crate metadata', async () => {
      // Mock crate info response
      axiosGetStub.resolves({
        data: {
          crate: { max_version: '1.2.3' },
          versions: [
            { num: '1.2.3', crate_size: 5000 },
            { num: '1.0.0', crate_size: 4000 }
          ]
        }
      });

      const service = new CratesService();
      const result = await service.getPackageSize('serde', '1.0.0');
      assert.strictEqual(result.size, 4000);
    });

    it('should fallback to max_version if version not specified', async () => {
      axiosGetStub.resolves({
        data: {
          crate: { max_version: '1.2.3' },
          versions: [
            { num: '1.2.3', crate_size: 5000 }
          ]
        }
      });
      const service = new CratesService();
      const result = await service.getPackageSize('serde');
      assert.strictEqual(result.size, 5000);
    });
  });
});
