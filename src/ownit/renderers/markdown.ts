import { describeContext } from "../context";
import type { SourceModel, VoicePacketV1 } from "../schema/voicePacket.v1";

function bullet(value: string): string {
  return `- ${value.replace(/\s+/g, " ").trim()}`;
}

function fenced(value: string): string {
  return ["```text", value.trim(), "```"].join("\n");
}

function renderSourceModel(sourceModel: SourceModel): string {
  return [
    "## 1. First-Pass Understanding Packet",
    "",
    "### Summary",
    "",
    sourceModel.summary,
    "",
    "### Core Claims",
    "",
    ...sourceModel.core_claims.map(bullet),
    "",
    "### Evidence Or Basis",
    "",
    ...sourceModel.evidence.map(bullet),
    "",
    "### Assumptions",
    "",
    ...sourceModel.assumptions.map(bullet),
    "",
    "### Weak Spots",
    "",
    ...sourceModel.weak_spots.map(bullet),
    "",
    "### Terms To Define",
    "",
    ...sourceModel.terms_to_define.map((item) =>
      bullet(`${item.term}: ${item.plain_language_definition} Why it matters: ${item.why_it_matters}`),
    ),
    "",
    "### Likely Questions",
    "",
    ...sourceModel.likely_questions.map((item) => bullet(`${item.question} Why it matters: ${item.why_it_matters}`)),
  ].join("\n");
}

export function renderVoicePacketMarkdown(packet: VoicePacketV1): string {
  return [
    "# OwnIt Voice Packet",
    "",
    `Generated at: ${packet.metadata.created_at}`,
    `Context: ${packet.metadata.context} (${describeContext(packet.metadata.context)})`,
    `Schema: ${packet.metadata.schema_version}`,
    "",
    renderSourceModel(packet.source_model),
    "",
    "## 2. ChatGPT Voice Mode Setup Prompt",
    "",
    "Paste this into ChatGPT text chat, then switch to Voice Mode.",
    "",
    fenced(packet.voice_mode_prompt),
    "",
    "## 3. Post-Voice Judge Prompt",
    "",
    "After the Voice Mode session, paste or reference the transcript and use this prompt.",
    "",
    fenced(packet.post_voice_judge_prompt),
    "",
    "## 4. Final Output Prompt",
    "",
    "Use this after the judge pass, when the weak spots have been repaired.",
    "",
    fenced(packet.final_output_prompt),
  ].join("\n");
}
