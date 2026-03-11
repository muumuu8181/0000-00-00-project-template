export type Status = 'success' | 'failure' | 'cancelled';

export interface ActionInputs {
  webhookUrl: string;
  status: Status;
  environment?: string;
  message?: string;
  // GitHub Context info (usually derived from context)
  authorName?: string;
  authorUrl?: string;
  authorIcon?: string;
  repoName?: string;
  ref?: string;
  sha?: string;
  commitMessage?: string;
  workflow?: string;
  runId?: number;
  runNumber?: number;
  duration?: number;
}

export interface SlackField {
  type: 'mrkdwn' | 'plain_text';
  text: string;
  emoji?: boolean;
}

export interface SlackBlock {
  type: 'section' | 'divider' | 'header' | 'context';
  text?: SlackField;
  fields?: SlackField[];
  elements?: any[]; // for images or buttons if needed
}

export interface SlackAttachment {
  color?: string;
  blocks?: SlackBlock[];
  fallback?: string;
}

export interface SlackPayload {
  username?: string;
  icon_emoji?: string;
  icon_url?: string;
  channel?: string;
  text?: string; // Fallback text
  attachments?: SlackAttachment[];
  blocks?: SlackBlock[];
}
