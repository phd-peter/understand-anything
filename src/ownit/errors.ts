import { allowedContextsText } from "./context";

export type OwnItErrorCode =
  | "missing_api_key"
  | "input_read_failed"
  | "empty_input"
  | "invalid_context"
  | "openai_request_failed"
  | "openai_timeout"
  | "schema_parse_failed"
  | "output_write_failed"
  | "usage_error";

export class OwnItError extends Error {
  code: OwnItErrorCode;
  exitCode: number;
  userMessage: string;
  debugCause?: unknown;

  constructor(options: {
    code: OwnItErrorCode;
    message: string;
    userMessage: string;
    exitCode?: number;
    debugCause?: unknown;
  }) {
    super(options.message);
    this.name = "OwnItError";
    this.code = options.code;
    this.exitCode = options.exitCode ?? 1;
    this.userMessage = options.userMessage;
    this.debugCause = options.debugCause;
  }
}

export function usageError(message: string): OwnItError {
  return new OwnItError({
    code: "usage_error",
    message,
    userMessage: `${message}\n\nRun: pnpm ownit --help`,
    exitCode: 2,
  });
}

export function missingApiKeyError(): OwnItError {
  return new OwnItError({
    code: "missing_api_key",
    message: "OPENAI_API_KEY is missing",
    userMessage:
      "OPENAI_API_KEY is missing. Set it before running OwnIt:\n\n  export OPENAI_API_KEY=your_api_key",
  });
}

export function invalidContextError(value: string | undefined): OwnItError {
  return new OwnItError({
    code: "invalid_context",
    message: `Invalid context: ${value ?? "(missing)"}`,
    userMessage: `Invalid context "${value ?? "(missing)"}". Use one of: ${allowedContextsText()}.`,
    exitCode: 2,
  });
}

export function inputReadFailedError(path: string, cause: unknown): OwnItError {
  return new OwnItError({
    code: "input_read_failed",
    message: `Could not read input file: ${path}`,
    userMessage: `Could not read input file: ${path}`,
    debugCause: cause,
  });
}

export function emptyInputError(path?: string): OwnItError {
  return new OwnItError({
    code: "empty_input",
    message: "Input file is empty",
    userMessage: path
      ? `Input file is empty: ${path}`
      : "Input is empty. Add the source material you want to own.",
    exitCode: 2,
  });
}

export function openAIRequestFailedError(cause: unknown): OwnItError {
  const maybeStatus = typeof cause === "object" && cause && "status" in cause ? ` (${String(cause.status)})` : "";

  return new OwnItError({
    code: "openai_request_failed",
    message: `OpenAI request failed${maybeStatus}`,
    userMessage:
      "OpenAI request failed. Check your API key, model access, and network connection, then try again.",
    debugCause: cause,
  });
}

export function openAITimeoutError(cause: unknown): OwnItError {
  return new OwnItError({
    code: "openai_timeout",
    message: "OpenAI request timed out",
    userMessage: "OpenAI request timed out. Try again with the same input.",
    debugCause: cause,
  });
}

export function schemaParseFailedError(cause: unknown): OwnItError {
  return new OwnItError({
    code: "schema_parse_failed",
    message: "OpenAI response did not match the OwnIt schema",
    userMessage:
      "OpenAI returned a response OwnIt could not safely parse. No output was written. Try again, or rerun with OWNIT_DEBUG=1 for details.",
    debugCause: cause,
  });
}

export function outputWriteFailedError(path: string, cause: unknown): OwnItError {
  return new OwnItError({
    code: "output_write_failed",
    message: `Could not write output: ${path}`,
    userMessage: `Could not write output: ${path}`,
    debugCause: cause,
  });
}

export function isOwnItError(error: unknown): error is OwnItError {
  return error instanceof OwnItError;
}
