import * as artifact from '@actions/artifact';
import * as fs from 'fs';
import * as path from 'path';
import { FlakyReport } from './types';

export async function uploadReport(report: FlakyReport, artifactName: string) {
  const artifactClient = new artifact.DefaultArtifactClient();
  const filePath = path.join(process.cwd(), 'flakiness-report.json');

  fs.writeFileSync(filePath, JSON.stringify(report, null, 2));

  await artifactClient.uploadArtifact(
    artifactName,
    [filePath],
    process.cwd()
  );
}
