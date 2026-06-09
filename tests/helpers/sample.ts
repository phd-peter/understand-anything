import type { SourceModel, VoicePacketV1 } from "../../src/ownit/schema/voicePacket.v1";

export const sampleSourceModel: SourceModel = {
  summary:
    "The material explains why an AI-assisted output must be owned through human understanding before the user speaks or signs their name.",
  core_claims: [
    "A polished AI output is not the same as human understanding.",
    "The user must be able to explain the output in their own words before using it.",
  ],
  evidence: [
    "The source describes a meeting where the user could not fully explain an AI-assisted administrative response.",
    "The source describes transcript summaries that were read passively and then forgotten.",
  ],
  assumptions: [
    "The user will use ChatGPT Voice Mode as the spoken verification environment.",
    "The user is preparing for an outward-facing moment.",
  ],
  weak_spots: [
    "The user may repeat fluent AI phrasing without understanding the underlying why.",
    "The source may not contain enough evidence for every confident claim.",
  ],
  terms_to_define: [
    {
      term: "ownership",
      plain_language_definition: "Being able to explain, defend, and correct the material in your own words.",
      why_it_matters: "The user wants to put their name or voice behind the output.",
    },
  ],
  likely_questions: [
    {
      question: "Why did you frame the answer this way?",
      why_it_matters: "It tests whether the user understands the decision behind the wording.",
    },
    {
      question: "What evidence supports this claim?",
      why_it_matters: "It tests whether the user can cite a basis instead of repeating a summary.",
    },
    {
      question: "What are you still unsure about?",
      why_it_matters: "It tests honest uncertainty rather than false fluency.",
    },
  ],
};

export const sampleVoicePacket: VoicePacketV1 = {
  source_model: sampleSourceModel,
  voice_mode_prompt: "Voice prompt: explain this without reading.",
  post_voice_judge_prompt: "Judge prompt: find hand-waving and unanswered why questions.",
  final_output_prompt: "Final prompt: write only what the user can defend.",
  metadata: {
    schema_version: "voice_packet.v1",
    context: "camera",
    created_at: "2026-06-10T00:00:00.000Z",
  },
};
