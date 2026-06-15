import { Email } from './types';
import { getAccessToken } from './auth';

export async function fetchEmails(): Promise<Email[]> {
  const token = await getAccessToken();
  if (!token) throw new Error('Not authenticated');

  // Fetch list of messages
  const listRes = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=15', {
    headers: { Authorization: `Bearer ${token}` },
  });
  const listData = await listRes.json();

  if (!listData.messages) return [];

  // Fetch details for each message
  const emails: Email[] = await Promise.all(
    listData.messages.map(async (msg: any) => {
      const msgRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}?format=full`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await msgRes.json();
      return parseGmailMessage(data);
    })
  );

  return emails;
}

function parseGmailMessage(data: any): Email {
  const headers = data.payload.headers;
  const getHeader = (name: string) => headers.find((h: any) => h.name.toLowerCase() === name.toLowerCase())?.value || '';

  const subject = getHeader('subject');
  let sender = getHeader('from');
  let senderEmail = sender;
  
  // Extract email address if in format "Name <email>"
  const emailRegex = /<([^>]+)>/;
  const match = sender.match(emailRegex);
  if (match) {
    senderEmail = match[1];
    sender = sender.replace(emailRegex, '').replace(/"/g, '').trim();
  } else {
    // If no <email> found, let's just use the full string for both
    sender = sender.trim();
  }

  const dateValue = getHeader('date');
  const dateObj = new Date(dateValue);
  const date = dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

  // Get body text
  let body = '';
  if (data.payload.parts) {
    const textPart = data.payload.parts.find((part: any) => part.mimeType === 'text/plain');
    if (textPart && textPart.body.data) {
      body = decodeBase64Url(textPart.body.data);
    } else if (data.payload.parts[0]?.parts) {
      // Sometimes it's nested
      const nestedPart = data.payload.parts[0].parts.find((part: any) => part.mimeType === 'text/plain');
      if (nestedPart && nestedPart.body.data) {
        body = decodeBase64Url(nestedPart.body.data);
      }
    }
  } else if (data.payload.body.data) {
    body = decodeBase64Url(data.payload.body.data);
  }

  // Determine folder based on labelIds
  let folder: 'inbox' | 'sent' | 'drafts' | 'archive' | 'trash' | 'starred' = 'inbox';
  const labelIds = data.labelIds || [];
  if (labelIds.includes('TRASH')) folder = 'trash';
  else if (labelIds.includes('SENT')) folder = 'sent';
  else if (labelIds.includes('DRAFT')) folder = 'drafts';
  else if (!labelIds.includes('INBOX')) folder = 'archive';
  
  if (labelIds.includes('STARRED')) folder = 'starred';

  const read = !labelIds.includes('UNREAD');

  let type: 'standard' | 'hpc' | 'github' | 'workflow' = 'standard';
  if (senderEmail.includes('github.com')) type = 'github';

  return {
    id: data.id,
    folder,
    sender,
    senderEmail,
    subject: subject || '(No subject)',
    snippet: data.snippet,
    body: body || data.snippet,
    date,
    read,
    tags: labelIds.filter((l: string) => !['INBOX', 'TRASH', 'UNREAD', 'CATEGORY_PERSONAL', 'CATEGORY_UPDATES', 'CATEGORY_FORUMS', 'CATEGORY_PROMOTIONS', 'CATEGORY_SOCIAL'].includes(l)).map((l: string) => l.toLowerCase()),
    type
  };
}

function decodeBase64Url(base64url: string): string {
  try {
    const base64 = base64url.replace(/-/g, '+').replace(/_/g, '/');
    return decodeURIComponent(escape(window.atob(base64)));
  } catch (e) {
    return 'Could not decode message content.';
  }
}

export async function sendEmail(to: string, subject: string, body: string) {
  const token = await getAccessToken();
  if (!token) throw new Error('Not authenticated');

  const emailLines = [
    `To: ${to}`,
    'Content-type: text/plain; charset=utf-8',
    'MIME-Version: 1.0',
    `Subject: =?utf-8?B?${btoa(unescape(encodeURIComponent(subject)))}?=`,
    '',
    body
  ];

  const emailString = emailLines.join('\r\n');
  const base64EncodedEmail = btoa(unescape(encodeURIComponent(emailString))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      raw: base64EncodedEmail
    })
  });

  if (!res.ok) {
    throw new Error('Failed to send email');
  }
}

export async function modifyEmail(id: string, action: 'trash' | 'archive' | 'markRead' | 'markUnread' | 'star' | 'unstar') {
  const token = await getAccessToken();
  if (!token) throw new Error('Not authenticated');

  if (action === 'trash') {
    await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${id}/trash`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` }
    });
    return;
  }

  let addLabelIds: string[] = [];
  let removeLabelIds: string[] = [];

  switch (action) {
    case 'archive':
      removeLabelIds.push('INBOX');
      break;
    case 'markRead':
      removeLabelIds.push('UNREAD');
      break;
    case 'markUnread':
      addLabelIds.push('UNREAD');
      break;
    case 'star':
      addLabelIds.push('STARRED');
      break;
    case 'unstar':
      removeLabelIds.push('STARRED');
      break;
  }

  await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${id}/modify`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      addLabelIds,
      removeLabelIds
    })
  });
}

