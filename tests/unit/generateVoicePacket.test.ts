import { generateVoicePacket } from "../../src/ownit/generateVoicePacket";
import { sampleSourceModel } from "../helpers/sample";

describe("generateVoicePacket", () => {
  it("combines the extracted source model with deterministic prompts", async () => {
    const packet = await generateVoicePacket({
      sourceText: "source text",
      context: "camera",
      now: () => new Date("2026-06-10T00:00:00.000Z"),
      sourceModelClient: {
        async extractSourceModel() {
          return sampleSourceModel;
        },
      },
    });

    expect(packet.metadata).toEqual({
      schema_version: "voice_packet.v1",
      context: "camera",
      created_at: "2026-06-10T00:00:00.000Z",
    });
    expect(packet.voice_mode_prompt).toContain("Voice Mode");
    expect(packet.voice_mode_prompt).toContain("자기 말로");
    expect(packet.post_voice_judge_prompt).toContain("hand-wave");
    expect(packet.final_output_prompt).toContain("최종 산출물");
  });

  it("rejects empty source text before calling the model", async () => {
    await expect(
      generateVoicePacket({
        sourceText: "  ",
        context: "camera",
        sourceModelClient: {
          async extractSourceModel() {
            throw new Error("should not be called");
          },
        },
      }),
    ).rejects.toMatchObject({ code: "empty_input" });
  });
});
