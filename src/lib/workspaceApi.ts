// Client-side Google Workspace API helpers (Sheets, Drive metadata, Gmail, People Contacts)
// All mutating actions require explicit confirmation in the UI before calling write/send helpers.

export interface SheetFileItem {
  id: string;
  name: string;
  modifiedTime?: string;
  webViewLink?: string;
}

export interface SheetPreviewData {
  spreadsheetId: string;
  title: string;
  sheetNames: string[];
  activeSheet: string;
  values: string[][];
}

export interface GmailMessageSummary {
  id: string;
  threadId: string;
  subject: string;
  from: string;
  date: string;
  snippet: string;
}

export interface WorkspaceContact {
  resourceName: string;
  name: string;
  email: string;
  organization?: string;
}

async function workspaceFetch<T>(url: string, accessToken: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Google Workspace API (${res.status}): ${text.slice(0, 220)}`);
  }

  return (await res.json()) as T;
}

export async function listUserSpreadsheets(accessToken: string): Promise<SheetFileItem[]> {
  const q = encodeURIComponent("mimeType='application/vnd.google-apps.spreadsheet' and trashed=false");
  const fields = encodeURIComponent('files(id,name,modifiedTime,webViewLink)');
  const data = await workspaceFetch<{ files?: SheetFileItem[] }>(
    `https://www.googleapis.com/drive/v3/files?q=${q}&fields=${fields}&orderBy=modifiedTime%20desc&pageSize=12`,
    accessToken
  );
  return data.files || [];
}

export async function readSpreadsheetPreview(
  accessToken: string,
  spreadsheetId: string,
  preferredSheet?: string
): Promise<SheetPreviewData> {
  // Always fetch spreadsheet metadata first to discover real sheet tab names
  const meta = await workspaceFetch<{
    properties?: { title?: string };
    sheets?: { properties?: { title?: string } }[];
  }>(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}?fields=properties.title,sheets.properties.title`,
    accessToken
  );

  const sheetNames = (meta.sheets || [])
    .map((s) => s.properties?.title || '')
    .filter(Boolean);
  const activeSheet =
    preferredSheet && sheetNames.includes(preferredSheet)
      ? preferredSheet
      : sheetNames[0] || '';

  if (!activeSheet) {
    return {
      spreadsheetId,
      title: meta.properties?.title || 'Untitled Spreadsheet',
      sheetNames: [],
      activeSheet: '',
      values: [],
    };
  }

  const encodedRange = encodeURIComponent(`'${activeSheet.replace(/'/g, "''")}'!A1:H25`);
  const rangeRes = await workspaceFetch<{ values?: string[][] }>(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodedRange}`,
    accessToken
  );

  return {
    spreadsheetId,
    title: meta.properties?.title || 'Untitled Spreadsheet',
    sheetNames,
    activeSheet,
    values: rangeRes.values || [],
  };
}

export async function createStudySpreadsheet(
  accessToken: string,
  title: string,
  sheetTitle: string,
  rows: (string | number)[][]
): Promise<{ spreadsheetId: string; spreadsheetUrl: string }> {
  const created = await workspaceFetch<{
    spreadsheetId: string;
    spreadsheetUrl: string;
  }>('https://sheets.googleapis.com/v4/spreadsheets', accessToken, {
    method: 'POST',
    body: JSON.stringify({
      properties: { title },
      sheets: [{ properties: { title: sheetTitle } }],
    }),
  });

  const encodedRange = encodeURIComponent(`'${sheetTitle.replace(/'/g, "''")}'!A1`);
  await workspaceFetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(created.spreadsheetId)}/values/${encodedRange}?valueInputOption=USER_ENTERED`,
    accessToken,
    {
      method: 'PUT',
      body: JSON.stringify({ values: rows }),
    }
  );

  return created;
}

export async function listGmailMessages(
  accessToken: string,
  queryText = ''
): Promise<GmailMessageSummary[]> {
  const qParam = queryText.trim() ? `&q=${encodeURIComponent(queryText.trim())}` : '';
  const list = await workspaceFetch<{ messages?: { id: string; threadId: string }[] }>(
    `https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=8${qParam}`,
    accessToken
  );

  const refs = list.messages || [];
  const details = await Promise.all(
    refs.slice(0, 8).map(async (m) => {
      const msg = await workspaceFetch<{
        id: string;
        threadId: string;
        snippet?: string;
        payload?: { headers?: { name: string; value: string }[] };
      }>(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(m.id)}?format=metadata&metadataHeaders=Subject&metadataHeaders=From&metadataHeaders=Date`,
        accessToken
      );
      const headers = msg.payload?.headers || [];
      const getHeader = (name: string) =>
        headers.find((h) => h.name.toLowerCase() === name.toLowerCase())?.value || '';

      return {
        id: msg.id,
        threadId: msg.threadId,
        subject: getHeader('Subject') || '(No subject)',
        from: getHeader('From') || 'Unknown sender',
        date: getHeader('Date') || '',
        snippet: msg.snippet || '',
      };
    })
  );

  return details;
}

function toBase64UrlUtf8(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function sendGmailMessage(
  accessToken: string,
  payload: { to: string; subject: string; body: string }
): Promise<{ id: string }> {
  const rawEmail = [
    `To: ${payload.to.trim()}`,
    `Subject: ${payload.subject.trim()}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset="UTF-8"',
    '',
    payload.body,
  ].join('\r\n');

  return workspaceFetch<{ id: string }>(
    'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
    accessToken,
    {
      method: 'POST',
      body: JSON.stringify({ raw: toBase64UrlUtf8(rawEmail) }),
    }
  );
}

export async function listGoogleContacts(accessToken: string): Promise<WorkspaceContact[]> {
  const data = await workspaceFetch<{
    connections?: {
      resourceName: string;
      names?: { displayName?: string }[];
      emailAddresses?: { value?: string }[];
      organizations?: { name?: string }[];
    }[];
  }>(
    'https://people.googleapis.com/v1/people/me/connections?personFields=names,emailAddresses,organizations&pageSize=50',
    accessToken
  );

  return (data.connections || [])
    .map((p) => ({
      resourceName: p.resourceName,
      name: p.names?.[0]?.displayName || 'Unnamed Contact',
      email: p.emailAddresses?.[0]?.value || '',
      organization: p.organizations?.[0]?.name || undefined,
    }))
    .filter((c) => Boolean(c.email));
}
