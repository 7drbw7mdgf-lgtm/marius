export type EmailType = 'standard' | 'automation' | 'alert' | 'github' | 'hpc' | 'workflow';
export type EmailFolder = 'inbox' | 'sent' | 'drafts' | 'outbox' | 'trash' | 'archive';

export interface Email {
  id: string;
  folder: EmailFolder;
  sender: string;
  senderEmail: string;
  avatar?: string;
  subject: string;
  snippet: string;
  body: string;
  date: string;
  read: boolean;
  tags: string[];
  type: EmailType;
  attachments?: { name: string; type: string; size: string; executable?: boolean }[];
  aiContext?: {
    summary?: string;
    actionItems?: string[];
    linkedArtifacts?: string[];
    sentiment?: string;
  };
}
