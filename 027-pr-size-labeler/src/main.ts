import 'dotenv/config';
import * as core from '@actions/core';
import { GitHubService } from './github';
import { calculateSize, determineLabel } from './labeler';
import { LabelThresholds, SizeLabel } from './types';

export async function run(): Promise<void> {
  try {
    const token = core.getInput('GITHUB_TOKEN', { required: true });

    const xsMax = parseInt(core.getInput('xs_max_size') || '10', 10);
    const sMax = parseInt(core.getInput('s_max_size') || '100', 10);
    const mMax = parseInt(core.getInput('m_max_size') || '500', 10);
    const lMax = parseInt(core.getInput('l_max_size') || '1000', 10);
    const failIfXl = core.getInput('fail_if_xl') === 'true';
    const ignoredFilesInput = core.getInput('ignored_files');
    const ignoredFiles = ignoredFilesInput
      ? ignoredFilesInput
          .split(/[\n,]/)
          .map((s) => s.trim())
          .filter((s) => s.length > 0)
      : [];

    const thresholds: LabelThresholds = {
      XS: xsMax,
      S: sMax,
      M: mMax,
      L: lMax,
    };

    const service = new GitHubService(token);
    const files = await service.getChangedFiles();
    const size = calculateSize(files, ignoredFiles);
    const label = determineLabel(size, thresholds);

    core.info(`Total size: ${size} lines`);
    core.info(`Determined label: ${label}`);

    const currentLabels = await service.getLabels();
    const allSizeLabels: SizeLabel[] = ['XS', 'S', 'M', 'L', 'XL'];

    // Remove old size labels if different
    for (const l of allSizeLabels) {
      if (l !== label && currentLabels.includes(l)) {
        core.info(`Removing old label: ${l}`);
        await service.removeLabel(l);
      }
    }

    // Add new label if not present
    if (!currentLabels.includes(label)) {
      core.info(`Adding label: ${label}`);
      await service.addLabel(label);
    }

    if (failIfXl && label === 'XL') {
      core.setFailed('PR is too large (XL). Blocking merge.');
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    core.setFailed(error.message);
  }
}

if (require.main === module) {
  run();
}
