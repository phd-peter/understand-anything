import { describeContext, isOwnItContext, parseOwnItContext } from "../../src/ownit/context";

describe("OwnIt contexts", () => {
  it("accepts the planned MVP contexts", () => {
    expect(isOwnItContext("meeting")).toBe(true);
    expect(isOwnItContext("camera")).toBe(true);
    expect(isOwnItContext("email")).toBe(true);
    expect(isOwnItContext("report")).toBe(true);
    expect(isOwnItContext("qa")).toBe(true);
  });

  it("rejects unsupported contexts", () => {
    expect(isOwnItContext("therapy")).toBe(false);
    expect(() => parseOwnItContext("therapy")).toThrow("Invalid context");
  });

  it("describes contexts in user-facing language", () => {
    expect(describeContext("camera")).toContain("camera-facing");
  });
});
