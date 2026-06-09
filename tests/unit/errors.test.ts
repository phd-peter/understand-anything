import { invalidContextError, missingApiKeyError, outputWriteFailedError } from "../../src/ownit/errors";

describe("OwnIt errors", () => {
  it("prints a direct setup message for missing API keys", () => {
    const error = missingApiKeyError();

    expect(error.code).toBe("missing_api_key");
    expect(error.userMessage).toContain("export OPENAI_API_KEY");
  });

  it("lists allowed contexts for invalid context values", () => {
    const error = invalidContextError("video");

    expect(error.code).toBe("invalid_context");
    expect(error.exitCode).toBe(2);
    expect(error.userMessage).toContain("meeting, camera, email, report, qa");
  });

  it("keeps write failure details available for debug mode", () => {
    const cause = new Error("permission denied");
    const error = outputWriteFailedError("/tmp/out", cause);

    expect(error.code).toBe("output_write_failed");
    expect(error.debugCause).toBe(cause);
  });
});
