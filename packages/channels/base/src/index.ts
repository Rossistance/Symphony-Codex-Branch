import type { ChannelId, ChannelMessage, ChannelSessionRecord } from '@symphony-assistant/shared-types';

export interface ChannelLoginResponse {
  channelId: ChannelId;
  session: ChannelSessionRecord;
  paired: boolean;
  pairingCode?: string;
  qrHint?: string;
}

export interface ChannelAdapter {
  id: ChannelId;
  getSession(): ChannelSessionRecord;
  login(): Promise<ChannelLoginResponse>;
  logout(): Promise<ChannelSessionRecord>;
  confirmPairing(pairingCode: string): Promise<ChannelSessionRecord>;
  sendMessage(handle: string, text: string): Promise<ChannelMessage>;
  receiveMessage(handle: string, text: string, displayName?: string): Promise<ChannelMessage>;
}
