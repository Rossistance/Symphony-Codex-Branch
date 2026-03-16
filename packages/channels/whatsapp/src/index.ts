import { randomUUID } from 'node:crypto';
import { ChannelAdapter } from '@symphony-assistant/channels-base';
import { getSymphonyPaths, readJsonFile, writeJsonFile } from '@symphony-assistant/config';
import type { ChannelMessage, ChannelSessionRecord } from '@symphony-assistant/shared-types';
import type { SymphonyStorage } from '@symphony-assistant/storage';

interface PersistedWhatsappSession {
  pairingCode?: string;
  state: string;
  pairedAt?: string;
  lastInboundAt?: string;
  lastOutboundAt?: string;
}

const sessionId = 'whatsapp-session';
const conversationIdFor = (handle: string) => `whatsapp:${handle}`;

export class SimulatedWhatsappChannel implements ChannelAdapter {
  readonly id = 'whatsapp' as const;
  private session: ChannelSessionRecord;
  private pairingCode?: string;

  constructor(private readonly storage: SymphonyStorage) {
    const { whatsappSessionFile } = getSymphonyPaths();
    const persisted = readJsonFile<PersistedWhatsappSession>(whatsappSessionFile);
    const stored = storage.getChannelSession('whatsapp');
    this.session =
      stored ??
      {
        id: sessionId,
        channelId: 'whatsapp',
        state: persisted?.state ?? 'disconnected',
        mode: 'simulated',
        sessionPath: whatsappSessionFile,
        health: {
          mode: 'simulated',
          pairedAt: persisted?.pairedAt,
          lastInboundAt: persisted?.lastInboundAt,
          lastOutboundAt: persisted?.lastOutboundAt
        },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
    this.pairingCode = persisted?.pairingCode;
    this.persist();
  }

  private persist() {
    const { whatsappSessionFile } = getSymphonyPaths();
    this.session = this.storage.saveChannelSession({
      ...this.session,
      sessionPath: whatsappSessionFile,
      health: {
        ...this.session.health,
        mode: 'simulated',
        pairingCode: this.pairingCode
      }
    });
    writeJsonFile(whatsappSessionFile, {
      pairingCode: this.pairingCode,
      state: this.session.state,
      pairedAt: this.session.health.pairedAt,
      lastInboundAt: this.session.health.lastInboundAt,
      lastOutboundAt: this.session.health.lastOutboundAt
    });
  }

  getSession(): ChannelSessionRecord {
    return this.session;
  }

  async login() {
    this.pairingCode = Math.random().toString().slice(2, 8);
    this.session = {
      ...this.session,
      state: 'pending_pairing',
      updatedAt: new Date().toISOString(),
      health: {
        ...this.session.health,
        pairingCode: this.pairingCode
      }
    };
    this.persist();
    return {
      channelId: 'whatsapp' as const,
      session: this.session,
      paired: false,
      pairingCode: this.pairingCode,
      qrHint: `WA-${this.pairingCode}`
    };
  }

  async confirmPairing(pairingCode: string): Promise<ChannelSessionRecord> {
    if (!this.pairingCode || pairingCode !== this.pairingCode) {
      throw new Error('Invalid pairing code');
    }

    this.session = {
      ...this.session,
      state: 'connected',
      updatedAt: new Date().toISOString(),
      health: {
        ...this.session.health,
        pairedAt: new Date().toISOString(),
        pairingCode: undefined
      }
    };
    this.pairingCode = undefined;
    this.persist();
    return this.session;
  }

  async logout(): Promise<ChannelSessionRecord> {
    this.pairingCode = undefined;
    this.session = {
      ...this.session,
      state: 'disconnected',
      updatedAt: new Date().toISOString(),
      health: {
        ...this.session.health,
        pairingCode: undefined
      }
    };
    this.persist();
    return this.session;
  }

  async sendMessage(handle: string, text: string): Promise<ChannelMessage> {
    if (this.session.state !== 'connected') {
      throw new Error('WhatsApp session is not connected');
    }

    const conversationId = conversationIdFor(handle);
    this.storage.ensureConversation({
      id: conversationId,
      source: 'whatsapp',
      channel: 'whatsapp',
      actorId: handle,
      title: handle
    });
    this.storage.appendMessage({
      id: randomUUID(),
      conversationId,
      role: 'assistant',
      actorId: 'owner',
      content: text
    });

    this.session = {
      ...this.session,
      health: {
        ...this.session.health,
        lastOutboundAt: new Date().toISOString(),
        lastHandle: handle
      }
    };
    this.persist();

    return {
      id: randomUUID(),
      channelId: 'whatsapp',
      sessionId,
      direction: 'outbound',
      handle,
      text,
      createdAt: new Date().toISOString()
    };
  }

  async receiveMessage(handle: string, text: string, displayName?: string): Promise<ChannelMessage> {
    const conversationId = conversationIdFor(handle);
    this.storage.ensureConversation({
      id: conversationId,
      source: 'whatsapp',
      channel: 'whatsapp',
      actorId: handle,
      title: displayName ?? handle
    });
    this.storage.appendMessage({
      id: randomUUID(),
      conversationId,
      role: 'user',
      actorId: handle,
      content: text
    });

    this.session = {
      ...this.session,
      health: {
        ...this.session.health,
        lastInboundAt: new Date().toISOString(),
        lastHandle: handle
      }
    };
    this.persist();

    return {
      id: randomUUID(),
      channelId: 'whatsapp',
      sessionId,
      direction: 'inbound',
      handle,
      displayName,
      text,
      createdAt: new Date().toISOString()
    };
  }
}

export const createWhatsappChannel = (storage: SymphonyStorage) => new SimulatedWhatsappChannel(storage);
