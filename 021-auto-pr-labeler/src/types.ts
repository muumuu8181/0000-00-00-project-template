export interface LabelRule {
  labels: string[];
  files?: string[];
  title?: string;
  branch?: string;
}

export interface Configuration {
  rules: LabelRule[];
}

export interface PRDetails {
  number: number;
  title: string;
  branch: string;
  files: string[];
}

export interface ActionInputs {
  githubToken: string;
  configurationPath?: string;
  configurationContent?: string;
  enableLabelRemoval: boolean;
}
