import { z } from "zod";
import { ownItContexts } from "../context";

const nonEmptyString = z.string().trim().min(1);
const nonEmptyStringArray = z.array(nonEmptyString).min(1);

export const TermToDefineSchema = z.object({
  term: nonEmptyString,
  plain_language_definition: nonEmptyString,
  why_it_matters: nonEmptyString,
});

export const LikelyQuestionSchema = z.object({
  question: nonEmptyString,
  why_it_matters: nonEmptyString,
});

export const SourceModelSchema = z.object({
  summary: nonEmptyString,
  core_claims: nonEmptyStringArray,
  evidence: nonEmptyStringArray,
  assumptions: nonEmptyStringArray,
  weak_spots: nonEmptyStringArray,
  terms_to_define: z.array(TermToDefineSchema).min(1),
  likely_questions: z.array(LikelyQuestionSchema).min(3),
});

export const VoicePacketV1Schema = z.object({
  source_model: SourceModelSchema,
  voice_mode_prompt: nonEmptyString,
  post_voice_judge_prompt: nonEmptyString,
  final_output_prompt: nonEmptyString,
  metadata: z.object({
    schema_version: z.literal("voice_packet.v1"),
    context: z.enum(ownItContexts),
    created_at: nonEmptyString,
  }),
});

export type SourceModel = z.infer<typeof SourceModelSchema>;
export type VoicePacketV1 = z.infer<typeof VoicePacketV1Schema>;

export const sourceModelJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "summary",
    "core_claims",
    "evidence",
    "assumptions",
    "weak_spots",
    "terms_to_define",
    "likely_questions",
  ],
  properties: {
    summary: { type: "string", minLength: 1 },
    core_claims: {
      type: "array",
      minItems: 1,
      items: { type: "string", minLength: 1 },
    },
    evidence: {
      type: "array",
      minItems: 1,
      items: { type: "string", minLength: 1 },
    },
    assumptions: {
      type: "array",
      minItems: 1,
      items: { type: "string", minLength: 1 },
    },
    weak_spots: {
      type: "array",
      minItems: 1,
      items: { type: "string", minLength: 1 },
    },
    terms_to_define: {
      type: "array",
      minItems: 1,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["term", "plain_language_definition", "why_it_matters"],
        properties: {
          term: { type: "string", minLength: 1 },
          plain_language_definition: { type: "string", minLength: 1 },
          why_it_matters: { type: "string", minLength: 1 },
        },
      },
    },
    likely_questions: {
      type: "array",
      minItems: 3,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["question", "why_it_matters"],
        properties: {
          question: { type: "string", minLength: 1 },
          why_it_matters: { type: "string", minLength: 1 },
        },
      },
    },
  },
} as const;
