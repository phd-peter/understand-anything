import { sampleVoicePacket } from "../helpers/sample";
import { renderVoicePacketMarkdown } from "../../src/ownit/renderers/markdown";

describe("Voice Packet markdown renderer", () => {
  it("renders every copy-ready section", () => {
    const markdown = renderVoicePacketMarkdown(sampleVoicePacket);

    expect(markdown).toContain("# OwnIt Voice Packet");
    expect(markdown).toContain("## 1. First-Pass Understanding Packet");
    expect(markdown).toContain("## 2. ChatGPT Voice Mode Setup Prompt");
    expect(markdown).toContain("## 3. Post-Voice Judge Prompt");
    expect(markdown).toContain("## 4. Final Output Prompt");
  });

  it("keeps generated prompts inside copyable text fences", () => {
    const markdown = renderVoicePacketMarkdown(sampleVoicePacket);

    expect(markdown.match(/```text/g)).toHaveLength(3);
    expect(markdown).toContain("Voice prompt: explain this without reading.");
  });
});
