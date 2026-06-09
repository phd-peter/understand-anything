import OpenAI from "openai";
import { type OwnItContext } from "../context";
import {
  missingApiKeyError,
  openAIRequestFailedError,
  openAITimeoutError,
  schemaParseFailedError,
} from "../errors";
import { buildSourceModelInput, buildSourceModelInstructions } from "../prompts/sourceModel.v1";
import { SourceModelSchema, sourceModelJsonSchema, type SourceModel } from "../schema/voicePacket.v1";

export const defaultOwnItModel = "gpt-5.5";

export interface SourceModelRequest {
  sourceText: string;
  context: OwnItContext;
  model?: string;
}

export interface SourceModelClient {
  extractSourceModel(request: SourceModelRequest): Promise<SourceModel>;
}

export interface ResponsesClient {
  responses: {
    create(request: Record<string, unknown>): Promise<{ output_text?: string }>;
  };
}

function parseResponseOutput(outputText: string | undefined): SourceModel {
  if (!outputText) {
    throw schemaParseFailedError(new Error("response.output_text was empty"));
  }

  try {
    const parsed = JSON.parse(outputText) as unknown;
    return SourceModelSchema.parse(parsed);
  } catch (error) {
    throw schemaParseFailedError(error);
  }
}

function isTimeoutLike(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  return /timeout|timed out|abort/i.test(error.message);
}

export function createSourceModelClientFromResponsesClient(client: ResponsesClient): SourceModelClient {
  return {
    async extractSourceModel(request) {
      let response: { output_text?: string };

      try {
        response = await client.responses.create({
          model: request.model ?? defaultOwnItModel,
          store: false,
          instructions: buildSourceModelInstructions(request.context),
          input: buildSourceModelInput(request.sourceText, request.context),
          text: {
            format: {
              type: "json_schema",
              name: "source_model_v1",
              strict: true,
              schema: sourceModelJsonSchema,
            },
          },
        });
      } catch (error) {
        if (isTimeoutLike(error)) {
          throw openAITimeoutError(error);
        }
        throw openAIRequestFailedError(error);
      }

      return parseResponseOutput(response.output_text);
    },
  };
}

export function createOpenAISourceModelClient(options?: {
  apiKey?: string | null;
  timeoutMs?: number;
}): SourceModelClient {
  const hasExplicitApiKey = Boolean(options && Object.prototype.hasOwnProperty.call(options, "apiKey"));
  const apiKey = hasExplicitApiKey ? options?.apiKey : process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw missingApiKeyError();
  }

  const client = new OpenAI({
    apiKey,
    timeout: options?.timeoutMs ?? 60_000,
  }) as unknown as ResponsesClient;

  return createSourceModelClientFromResponsesClient(client);
}
