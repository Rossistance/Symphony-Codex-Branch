import { createHash, randomUUID } from 'node:crypto';
import { loadRuntimeConfig, getConnectorCredentialPath, readJsonFile, writeJsonFile } from '@symphony-assistant/config';
import type {
  CalendarEventMutationRequest,
  CalendarEventRecord,
  ConnectorAccount,
  ConnectorLoginStartResponse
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

const CALENDAR_SCOPES = ['https://www.googleapis.com/auth/calendar', 'openid', 'email', 'profile'];

const encodeBase64Url = (value: Buffer) =>
  value.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');

const buildCodeChallenge = (codeVerifier: string) => encodeBase64Url(createHash('sha256').update(codeVerifier).digest());

export class GoogleCalendarConnector {
  constructor(private readonly storage: SymphonyStorage) {}

  private getAccountOrThrow(accountId: string): ConnectorAccount {
    const account = this.storage.getConnectorAccount(accountId);
    if (!account) {
      throw new Error(`Unknown Google Calendar connector account: ${accountId}`);
    }
    return account;
  }

  private readCredential(accountId: string): StoredGoogleCredential | undefined {
    return readJsonFile<StoredGoogleCredential>(getConnectorCredentialPath('google_calendar', accountId));
  }

  private writeCredential(accountId: string, credential: StoredGoogleCredential) {
    writeJsonFile(getConnectorCredentialPath('google_calendar', accountId), credential);
  }

  async startLogin(): Promise<ConnectorLoginStartResponse> {
    const runtime = loadRuntimeConfig();
    const flowId = randomUUID();
    const state = flowId;
    const codeVerifier = encodeBase64Url(Buffer.from(randomUUID().replace(/-/g, '')));
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
    this.storage.createOAuthFlow({
      id: flowId,
      connectorId: 'google_calendar',
      state,
      codeVerifier,
      requestedScopes: CALENDAR_SCOPES,
      redirectUri: runtime.google.redirectUri,
      status: 'pending',
      expiresAt,
      createdAt: new Date().toISOString()
    });

    if (!runtime.google.clientId || !runtime.google.clientSecret) {
      return {
        connectorId: 'google_calendar',
        flowId,
        expiresAt,
        authUrl: `local://google-calendar-simulated-auth?flowId=${flowId}&code=simulated`
      };
    }

    const query = new URLSearchParams({
      client_id: runtime.google.clientId,
      redirect_uri: runtime.google.redirectUri,
      response_type: 'code',
      scope: CALENDAR_SCOPES.join(' '),
      access_type: 'offline',
      prompt: 'consent',
      code_challenge: buildCodeChallenge(codeVerifier),
      code_challenge_method: 'S256',
      state
    });

    return {
      connectorId: 'google_calendar',
      flowId,
      expiresAt,
      authUrl: `${runtime.google.oauthBaseUrl}?${query.toString()}`
    };
  }

  async completeLogin(flowId: string, code: string): Promise<ConnectorAccount> {
    const runtime = loadRuntimeConfig();
    const flow = this.storage.getOAuthFlow(flowId);
    if (!flow || flow.connectorId !== 'google_calendar') {
      throw new Error('Unknown Google Calendar auth flow');
    }

    let credential: StoredGoogleCredential;
    let email = 'simulated.calendar@symphony.local';
    let name = 'Simulated Calendar';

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
      connectorId: 'google_calendar',
      label: email,
      credentialRef: getConnectorCredentialPath('google_calendar', accountId),
      state: 'connected',
      scopes: CALENDAR_SCOPES,
      externalAccountEmail: email,
      externalAccountId: email,
      settings: { mode: credential.mode, name }
    });
    this.storage.recordConnectorEvent({
      id: randomUUID(),
      connectorAccountId: account.id,
      eventType: 'calendar_auth_completed',
      payload: { mode: credential.mode, email }
    });
    return account;
  }

  private async getAccessToken(account: ConnectorAccount): Promise<StoredGoogleCredential> {
    const runtime = loadRuntimeConfig();
    const credential = this.readCredential(account.id);
    if (!credential) {
      throw new Error('Missing Google Calendar credential');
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

  async listEvents(accountId: string, timeMin?: string, timeMax?: string): Promise<CalendarEventRecord[]> {
    const account = this.getAccountOrThrow(accountId);
    const credential = await this.getAccessToken(account);
    if (credential.mode === 'simulated') {
      return this.storage
        .listConnectorEvents(accountId)
        .filter((event) => String(event.eventType).startsWith('calendar_event'))
        .map((event) => event.payload as CalendarEventRecord)
        .filter((event) => event.status !== 'cancelled');
    }

    const runtime = loadRuntimeConfig();
    const query = new URLSearchParams({
      singleEvents: 'true',
      orderBy: 'startTime'
    });
    if (timeMin) {
      query.set('timeMin', timeMin);
    }
    if (timeMax) {
      query.set('timeMax', timeMax);
    }

    const response = await fetch(`${runtime.google.apiBaseUrl}/calendar/v3/calendars/primary/events?${query.toString()}`, {
      headers: {
        Authorization: `Bearer ${credential.accessToken}`
      }
    });
    const payload = (await response.json()) as {
      items?: Array<{
        id: string;
        summary?: string;
        description?: string;
        status?: string;
        htmlLink?: string;
        start?: { dateTime?: string; date?: string };
        end?: { dateTime?: string; date?: string };
      }>;
    };
    return (payload.items ?? []).map((item) => ({
      id: item.id,
      summary: item.summary ?? 'Untitled event',
      description: item.description,
      status: item.status,
      htmlLink: item.htmlLink,
      startAt: item.start?.dateTime ?? item.start?.date ?? '',
      endAt: item.end?.dateTime ?? item.end?.date ?? ''
    }));
  }

  async createEvent(request: CalendarEventMutationRequest): Promise<CalendarEventRecord> {
    const account = this.getAccountOrThrow(request.accountId);
    const credential = await this.getAccessToken(account);
    if (credential.mode === 'simulated') {
      const event: CalendarEventRecord = {
        id: randomUUID(),
        summary: request.summary,
        description: request.description,
        startAt: request.startAt,
        endAt: request.endAt,
        status: 'confirmed'
      };
      this.storage.recordConnectorEvent({
        id: randomUUID(),
        connectorAccountId: account.id,
        eventType: 'calendar_event_created',
        remoteId: event.id,
        payload: { ...event }
      });
      return event;
    }

    const runtime = loadRuntimeConfig();
    const response = await fetch(`${runtime.google.apiBaseUrl}/calendar/v3/calendars/primary/events`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${credential.accessToken}`,
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        summary: request.summary,
        description: request.description,
        start: { dateTime: request.startAt },
        end: { dateTime: request.endAt }
      })
    });
    const payload = (await response.json()) as {
      id: string;
      summary?: string;
      description?: string;
      status?: string;
      htmlLink?: string;
      start?: { dateTime?: string };
      end?: { dateTime?: string };
    };
    return {
      id: payload.id,
      summary: payload.summary ?? request.summary,
      description: payload.description,
      startAt: payload.start?.dateTime ?? request.startAt,
      endAt: payload.end?.dateTime ?? request.endAt,
      status: payload.status,
      htmlLink: payload.htmlLink
    };
  }

  async updateEvent(request: CalendarEventMutationRequest): Promise<CalendarEventRecord> {
    if (!request.eventId) {
      throw new Error('Event ID is required for calendar update');
    }

    const account = this.getAccountOrThrow(request.accountId);
    const credential = await this.getAccessToken(account);
    if (credential.mode === 'simulated') {
      const event: CalendarEventRecord = {
        id: request.eventId,
        summary: request.summary,
        description: request.description,
        startAt: request.startAt,
        endAt: request.endAt,
        status: 'confirmed'
      };
      this.storage.recordConnectorEvent({
        id: randomUUID(),
        connectorAccountId: account.id,
        eventType: 'calendar_event_updated',
        remoteId: event.id,
        payload: { ...event }
      });
      return event;
    }

    const runtime = loadRuntimeConfig();
    const response = await fetch(`${runtime.google.apiBaseUrl}/calendar/v3/calendars/primary/events/${request.eventId}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${credential.accessToken}`,
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        summary: request.summary,
        description: request.description,
        start: { dateTime: request.startAt },
        end: { dateTime: request.endAt }
      })
    });
    const payload = (await response.json()) as {
      id: string;
      summary?: string;
      description?: string;
      status?: string;
      htmlLink?: string;
      start?: { dateTime?: string };
      end?: { dateTime?: string };
    };
    return {
      id: payload.id,
      summary: payload.summary ?? request.summary,
      description: payload.description,
      startAt: payload.start?.dateTime ?? request.startAt,
      endAt: payload.end?.dateTime ?? request.endAt,
      status: payload.status,
      htmlLink: payload.htmlLink
    };
  }

  async cancelEvent(accountId: string, eventId: string): Promise<{ id: string; status: string }> {
    const account = this.getAccountOrThrow(accountId);
    const credential = await this.getAccessToken(account);
    if (credential.mode === 'simulated') {
      this.storage.recordConnectorEvent({
        id: randomUUID(),
        connectorAccountId: account.id,
        eventType: 'calendar_event_cancelled',
        remoteId: eventId,
        payload: {
          id: eventId,
          summary: 'Cancelled simulated event',
          startAt: new Date().toISOString(),
          endAt: new Date().toISOString(),
          status: 'cancelled'
        }
      });
      return { id: eventId, status: 'cancelled' };
    }

    const runtime = loadRuntimeConfig();
    const response = await fetch(`${runtime.google.apiBaseUrl}/calendar/v3/calendars/primary/events/${eventId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${credential.accessToken}`
      }
    });
    if (!response.ok && response.status !== 204) {
      throw new Error(`Calendar delete failed with status ${response.status}`);
    }
    return { id: eventId, status: 'cancelled' };
  }

  async sync(accountId: string) {
    const events = await this.listEvents(accountId);
    this.storage.recordConnectorEvent({
      id: randomUUID(),
      connectorAccountId: accountId,
      eventType: 'calendar_sync',
      payload: { eventCount: events.length }
    });
    return { accountId, synced: events.length };
  }
}

export const createGoogleCalendarConnector = (storage: SymphonyStorage) => new GoogleCalendarConnector(storage);
