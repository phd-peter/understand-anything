import type { VoicePacketV1 } from "../schema/voicePacket.v1";

export function renderVoicePacketJson(packet: VoicePacketV1): string {
  return `${JSON.stringify(packet, null, 2)}\n`;
}
