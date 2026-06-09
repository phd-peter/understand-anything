import { OwnItError } from "../../src/ownit/errors";
import { createSourceModelClientFromResponsesClient } from "../../src/ownit/openai/sourceModelClient";
import { sampleSourceModel } from "../helpers/sample";

describe("source model OpenAI client", () => {
  it("sends Responses API requests with store:false and text.format schema", async () => {
    const requests: Array<Record<string, unknown>> = [];
    const client = createSourceModelClientFromResponsesClient({
      responses: {
        async create(request) {
          requests.push(request);
          return { output_text: JSON.stringify(sampleSourceModel) };
        },
      },
    });

    const result = await client.extractSourceModel({
      sourceText: "source",
      context: "meeting",
      model: "test-model",
    });

    expect(result).toEqual(sampleSourceModel);
    expect(requests).toHaveLength(1);
    expect(requests[0]).toMatchObject({
      model: "test-model",
      store: false,
    });
    expect(requests[0]?.text).toMatchObject({
      format: {
        type: "json_schema",
        name: "source_model_v1",
        strict: true,
      },
    });
  });

  it("turns malformed model output into a schema parse error", async () => {
    const client = createSourceModelClientFromResponsesClient({
      responses: {
        async create() {
          return { output_text: JSON.stringify({ nope: true }) };
        },
      },
    });

    await expect(
      client.extractSourceModel({
        sourceText: "source",
        context: "meeting",
      }),
    ).rejects.toMatchObject({
      code: "schema_parse_failed",
    } satisfies Partial<OwnItError>);
  });

  it("wraps API failures in a user-facing OpenAI error", async () => {
    const client = createSourceModelClientFromResponsesClient({
      responses: {
        async create() {
          throw new Error("network down");
        },
      },
    });

    await expect(
      client.extractSourceModel({
        sourceText: "source",
        context: "meeting",
      }),
    ).rejects.toMatchObject({
      code: "openai_request_failed",
    } satisfies Partial<OwnItError>);
  });
});
