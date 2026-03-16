import { createHash, randomUUID } from 'node:crypto';
import { loadRuntimeConfig, getConnectorCredentialPath, readJsonFile, writeJsonFile } from '@symphony-assistant/config';
import type {
  ConnectorAccount,
  ConnectorLoginStartResponse,
  GmailDraftRequest,
  GmailMessageSummary,
  GmailSendRequest
} from '@symphony-assistant/shared-types';
import type { SymphonyStorage } from '@symphony-assistant/storage';

interface StoredGoogleCredential {
  mode: 'simulated' | 'live';
  accessToken?: string;
  refreshToken?: string;
  expiryDate?: string;
  scope?: string;
  email?: string;
  name?: string;
}

const GMAIL_SCOPES = [
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/gmail.compose',
  'https://www.googleapis.com/auth/gmail.send',
  'openid',
  'email',
  'profile'
];

const encodeBase64Url = (value: Buffer) =>
  value.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');

const buildCodeChallenge = (codeVerifier: string) => encodeBase64Url(createHash('sha256').update(codeVerifier).digest());

const encodeEmail = (to: string, subject: string, body: string) =>
  Buffer.from(`To: ${to}\r\nSubject: ${subject}\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\n${body}`, 'utf8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');

export class GoogleMailConnector {
  constructor(private readonly storage: SymphonyStorage) {}

  private getAccountOrThrow(accountId: string): ConnectorAccount {
    const account = this.storage.getConnectorAccount(accountId);
    if (!account) {
      throw new Error(`Unknown Gmail connector account: ${accountId}`);
    }
    return account;
  }

  private readCredential(accountId: string): StoredGoogleCredential | undefined {
    return readJsonFile<StoredGoogleCredential>(getConnectorCredentialPath('gmail', accountId));
  }

  private writeCredential(accountId: string, credential: StoredGoogleCredential) {
    writeJsonFile(getConnectorCredentialPath('gmail', accountId), credential);
  }

  async startLogin(): Promise<ConnectorLoginStartResponse> {
    const runtime = loadRuntimeConfig();
    const flowId = randomUUID();
    const state = flowId;
    const codeVerifier = encodeBase64Url(Buffer.from(randomUUID().replace(/-/g, '')));
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
    this.storage.createOAuthFlow({
      id: flowId,
      connectorId: 'gmail',
      state,
      codeVerifier,
      requestedScopes: GMAIL_SCOPES,
      redirectUri: runtime.google.redirectUri,
      status: 'pending',
      expiresAt,
      createdAt: new Date().toISOString()
    });

    if (!runtime.google.clientId || !runtime.google.clientSecret) {
      return {
        connectorId: 'gmail',
        flowId,
        expiresAt,
        authUrl: `local://google-gmail-simulated-auth?flowId=${flowId}&code=simulated`
      };
    }

    const query = new URLSearchParams({
      client_id: runtime.google.clientId,
      redirect_uri: runtime.google.redirectUri,
      response_type: 'code',
      scope: GMAIL_SCOPES.join(' '),
      access_type: 'offline',
      prompt: 'consent',
      code_challenge: buildCodeChallenge(codeVerifier),
      code_challenge_method: 'S256',
      state
    });

    return {
      connectorId: 'gmail',
      flowId,
      expiresAt,
      authUrl: `${runtime.google.oauthBaseUrl}?${query.toString()}`
    };
  }

  async completeLogin(flowId: string, code: string): Promise<ConnectorAccount> {
    const runtime = loadRuntimeConfig();
    const flow = this.storage.getOAuthFlow(flowId);
    if (!flow || flow.connectorId !== 'gmail') {
      throw new Error('Unknown Gmail auth flow');
    }

    let credential: StoredGoogleCredential;
    let email = 'simulated.gmail@symphony.local';
    let name = 'Simulated Gmail';

    if (!runtime.google.clientId || !runtime.google.clientSecret || code.startsWith('simulated')) {
      credential = {
        mode: 'simulated',
        email,
        name
      };
    } else {
      const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          client_id: runtime.google.clientId,
          client_secret: runtime.google.clientSecret,
          code,
          code_verifier: flow.codeVerifier,
          grant_type: 'authorization_code',
          redirect_uri: flow.redirectUri
        })
      });

      if (!tokenResponse.ok) {
        throw new Error(`Google token exchange failed with status ${tokenResponse.status}`);
      }

      const tokenPayload = (await tokenResponse.json()) as {
        access_token?: string;
        refresh_token?: string;
        expires_in?: number;
        scope?: string;
      };
      const profileResponse = await fetch(`${runtime.google.apiBaseUrl}/oauth2/v2/userinfo`, {
        headers: {
          Authorization: `Bearer ${tokenPayload.access_token}`
        }
      });
      const profile = (await profileResponse.json()) as { email?: string; name?: string };
      email = profile.email ?? email;
      name = profile.name ?? email;
      credential = {
        mode: 'live',
        accessToken: tokenPayload.access_token,
        refreshToken: tokenPayload.refresh_token,
        expiryDate: tokenPayload.expires_in ? new Date(Date.now() + tokenPayload.expires_in * 1000).toISOString() : undefined,
        scope: tokenPayload.scope,
        email,
        name
      };
    }

    const accountId = email.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase();
    this.writeCredential(accountId, credential);
    this.storage.completeOAuthFlow(flowId);
    const account = this.storage.upsertConnectorAccount({
      id: accountId,
      connectorId: 'gmail',
      label: email,
      credentialRef: getConnectorCredentialPath('gmail', accountId),
      state: 'connected',
      scopes: GMAIL_SCOPES,
      externalAccountEmail: email,
      externalAccountId: email,
      settings: { mode: credential.mode, name }
    });
    this.storage.recordConnectorEvent({
      id: randomUUID(),
      connectorAccountId: account.id,
      eventType: 'gmail_auth_completed',
      payload: { mode: credential.mode, email }
    });
    return account;
  }

  private async getAccessToken(account: ConnectorAccount): Promise<StoredGoogleCredential> {
    const runtime = loadRuntimeConfig();
    const credential = this.readCredential(account.id);
    if (!credential) {
      throw new Error('Missing Gmail credential');
    }

    if (credential.mode === 'simulated') {
      return credential;
    }

    if (!credential.expiryDate || new Date(credential.expiryDate).getTime() > Date.now() + 30_000) {
      return credential;
    }

    if (!credential.refreshToken || !runtime.google.clientId || !runtime.google.clientSecret) {
      return credential;
    }

    const refreshResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: runtime.google.clientId,
        client_secret: runtime.google.clientSecret,
        grant_type: 'refresh_token',
        refresh_token: credential.refreshToken
      })
    });
    const refreshed = (await refreshResponse.json()) as { access_token?: string; expires_in?: number; scope?: string };
    const nextCredential: StoredGoogleCredential = {
      ...credential,
      accessToken: refreshed.access_token ?? credential.accessToken,
      expiryDate: refreshed.expires_in ? new Date(Date.now() + refreshed.expires_in * 1000).toISOString() : credential.expiryDate,
      scope: refreshed.scope ?? credential.scope
    };
    this.writeCredential(account.id, nextCredential);
    return nextCredential;
  }

  async listMessages(accountId: string, query = '', maxResults = 10): Promise<GmailMessageSummary[]> {
    const account = this.getAccountOrThrow(accountId);
    const credential = await this.getAccessToken(account);
    if (credential.mode === 'simulated') {
      const events = this.storage.listConnectorEvents(accountId);
      const simulated = events
        .filter((event) => String(event.eventType).startsWith('gmail_'))
        .map((event, index) => ({
          id: String(event.id),
          threadId: `sim-${index}`,
          from: credential.email,
          subject: (event.payload as { subject?: string }).subject ?? String(event.eventType),
          snippet: (event.payload as { body?: string }).body ?? 'Simulated Gmail activity',
          receivedAt: String(event.receivedAt),
          labels: [String(event.eventType)]
        }));
      return simulated.length > 0
        ? simulated
        : [
            {
              id: 'sim-gmail-1',
              threadId: 'sim-thread-1',
              from: 'ops@symphony.local',
              subject: 'Simulated inbox ready',
              snippet: 'Gmail connector is running in simulated mode until Google OAuth credentials are configured.',
              receivedAt: new Date().toISOString(),
              labels: ['SIMULATED']
            }
          ];
    }

    const runtime = loadRuntimeConfig();
    const response = await fetch(
      `${runtime.google.apiBaseUrl}/gmail/v1/users/me/messages?maxResults=${maxResults}&q=${encodeURIComponent(query)}`,
      {
        headers: {
          Authorization: `Bearer ${credential.accessToken}`
        }
      }
    );
    const payload = (await response.json()) as { messages?: Array<{ id: string; threadId: string }> };
    const messages = await Promise.all(
      (payload.messages ?? []).map(async (message) => {
        const detailResponse = await fetch(
          `${runtime.google.apiBaseUrl}/gmail/v1/users/me/messages/${message.id}?format=metadata&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Date`,
          {
            headers: {
              Authorization: `Bearer ${credential.accessToken}`
            }
          }
        );
        const detail = (await detailResponse.json()) as {
          id: string;
          threadId: string;
          snippet?: string;
          labelIds?: string[];
          internalDate?: string;
          payload?: { headers?: Array<{ name: string; value: string }> };
        };
        const headers = detail.payload?.headers ?? [];
        const from = headers.find((header) => header.name === 'From')?.value;
        const subject = headers.find((header) => header.name === 'Subject')?.value;
        return {
          id: detail.id,
          threadId: detail.threadId,
          from,
          subject,
          snippet: detail.snippet,
          receivedAt: detail.internalDate ? new Date(Number(detail.internalDate)).toISOString() : undefined,
          labels: detail.labelIds ?? []
        };
      })
    );
    return messages;
  }

  async createDraft(request: GmailDraftRequest) {
    const account = this.getAccountOrThrow(request.accountId);
    const credential = await this.getAccessToken(account);
    if (credential.mode === 'simulated') {
      this.storage.recordConnectorEvent({
        id: randomUUID(),
        connectorAccountId: account.id,
        eventType: 'gmail_draft_created',
        payload: { ...request }
      });
      return { id: randomUUID(), status: 'drafted', mode: 'simulated' as const };
    }

    const runtime = loadRuntimeConfig();
    const response = await fetch(`${runtime.google.apiBaseUrl}/gmail/v1/users/me/drafts`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${credential.accessToken}`,
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        message: {
          raw: encodeEmail(request.to, request.subject, request.body)
        }
      })
    });
    return response.json();
  }

  async sendMessage(request: GmailSendRequest) {
    const account = this.getAccountOrThrow(request.accountId);
    const credential = await this.getAccessToken(account);
    if (credential.mode === 'simulated') {
      this.storage.recordConnectorEvent({
        id: randomUUID(),
        connectorAccountId: account.id,
        eventType: 'gmail_message_sent',
        payload: { ...request }
      });
      return { id: randomUUID(), status: 'sent', mode: 'simulated' as const };
    }

    const runtime = loadRuntimeConfig();
    const response = await fetch(`${runtime.google.apiBaseUrl}/gmail/v1/users/me/messages/send`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${credential.accessToken}`,
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        raw: encodeEmail(request.to, request.subject, request.body)
      })
    });
    return response.json();
  }

  async sync(accountId: string) {
    const messages = await this.listMessages(accountId);
    this.storage.recordConnectorEvent({
      id: randomUUID(),
      connectorAccountId: accountId,
      eventType: 'gmail_sync',
      payload: { messageCount: messages.length }
    });
    return { accountId, synced: messages.length };
  }
}

export const createGoogleMailConnector = (storage: SymphonyStorage) => new GoogleMailConnector(storage);
