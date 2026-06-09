import { sampleVoicePacket } from "../helpers/sample";
import { SourceModelSchema, VoicePacketV1Schema } from "../../src/ownit/schema/voicePacket.v1";

describe("VoicePacketV1 schema", () => {
  it("accepts a complete packet", () => {
    expect(VoicePacketV1Schema.parse(sampleVoicePacket)).toEqual(sampleVoicePacket);
  });

  it("rejects malformed source models", () => {
    expect(() =>
      SourceModelSchema.parse({
        ...sampleVoicePacket.source_model,
        likely_questions: [],
      }),
    ).toThrow();
  });
});
