import { type OwnItContext } from "./context";
import { emptyInputError } from "./errors";
import { createOpenAISourceModelClient, type SourceModelClient } from "./openai/sourceModelClient";
import { buildFinalOutputPrompt } from "./prompts/finalOutput.v1";
import { buildPostVoiceJudgePrompt } from "./prompts/postVoiceJudge.v1";
import { buildVoiceModePrompt } from "./prompts/voiceMode.v1";
import { VoicePacketV1Schema, type VoicePacketV1 } from "./schema/voicePacket.v1";

export interface GenerateVoicePacketOptions {
  sourceText: string;
  context: OwnItContext;
  model?: string;
  apiKey?: string | null;
  now?: () => Date;
  sourceModelClient?: SourceModelClient;
}

export async function generateVoicePacket(options: GenerateVoicePacketOptions): Promise<VoicePacketV1> {
  if (!options.sourceText.trim()) {
    throw emptyInputError();
  }

  const hasExplicitApiKey = Object.prototype.hasOwnProperty.call(options, "apiKey");
  const sourceModelClient =
    options.sourceModelClient ??
    createOpenAISourceModelClient(hasExplicitApiKey ? { apiKey: options.apiKey } : undefined);
  const sourceModel = await sourceModelClient.extractSourceModel({
    sourceText: options.sourceText,
    context: options.context,
    model: options.model,
  });

  const packet: VoicePacketV1 = {
    source_model: sourceModel,
    voice_mode_prompt: buildVoiceModePrompt(sourceModel, options.context),
    post_voice_judge_prompt: buildPostVoiceJudgePrompt(sourceModel, options.context),
    final_output_prompt: buildFinalOutputPrompt(options.context),
    metadata: {
      schema_version: "voice_packet.v1",
      context: options.context,
      created_at: (options.now ?? (() => new Date()))().toISOString(),
    },
  };

  return VoicePacketV1Schema.parse(packet);
}
