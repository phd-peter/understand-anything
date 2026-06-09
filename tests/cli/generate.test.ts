import { mkdtemp, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { runCli } from "../../src/cli";
import { sampleVoicePacket } from "../helpers/sample";

function createIo() {
  let stdout = "";
  let stderr = "";

  return {
    io: {
      stdout: {
        write(value: string) {
          stdout += value;
          return true;
        },
      },
      stderr: {
        write(value: string) {
          stderr += value;
          return true;
        },
      },
    },
    get stdout() {
      return stdout;
    },
    get stderr() {
      return stderr;
    },
  };
}

async function createTempProject(): Promise<string> {
  return mkdtemp(path.join(os.tmpdir(), "ownit-cli-"));
}

describe("ownit CLI", () => {
  it("prints help", async () => {
    const io = createIo();
    const exitCode = await runCli(["--help"], { io: io.io });

    expect(exitCode).toBe(0);
    expect(io.stdout).toContain("pnpm ownit generate");
  });

  it("writes markdown and JSON outputs for valid input", async () => {
    const cwd = await createTempProject();
    const inputPath = path.join(cwd, "input.md");
    await writeFile(inputPath, "source text", "utf8");
    const io = createIo();

    const exitCode = await runCli(["generate", "input.md", "--context", "camera", "--out", "out"], {
      cwd,
      io: io.io,
      generate: async () => sampleVoicePacket,
    });

    expect(exitCode).toBe(0);
    expect(io.stdout).toContain("OwnIt packet written");
    expect(await readFile(path.join(cwd, "out", "ownit-packet.md"), "utf8")).toContain(
      "ChatGPT Voice Mode Setup Prompt",
    );
    expect(JSON.parse(await readFile(path.join(cwd, "out", "ownit-packet.json"), "utf8"))).toMatchObject({
      metadata: { schema_version: "voice_packet.v1" },
    });
  });

  it("uses OWNIT_MODEL from the environment when --model is omitted", async () => {
    const cwd = await createTempProject();
    await writeFile(path.join(cwd, "input.md"), "source text", "utf8");
    const io = createIo();
    let observedModel: string | undefined;

    const exitCode = await runCli(["generate", "input.md", "--context", "camera"], {
      cwd,
      io: io.io,
      env: { OPENAI_API_KEY: "test-key", OWNIT_MODEL: "env-model" },
      generate: async (options) => {
        observedModel = options.model;
        return sampleVoicePacket;
      },
    });

    expect(exitCode).toBe(0);
    expect(observedModel).toBe("env-model");
  });

  it("lets --model override OWNIT_MODEL", async () => {
    const cwd = await createTempProject();
    await writeFile(path.join(cwd, "input.md"), "source text", "utf8");
    const io = createIo();
    let observedModel: string | undefined;

    const exitCode = await runCli(["generate", "input.md", "--context", "camera", "--model", "cli-model"], {
      cwd,
      io: io.io,
      env: { OPENAI_API_KEY: "test-key", OWNIT_MODEL: "env-model" },
      generate: async (options) => {
        observedModel = options.model;
        return sampleVoicePacket;
      },
    });

    expect(exitCode).toBe(0);
    expect(observedModel).toBe("cli-model");
  });

  it("fails clearly for invalid contexts", async () => {
    const io = createIo();
    const exitCode = await runCli(["generate", "input.md", "--context", "video"], { io: io.io });

    expect(exitCode).toBe(2);
    expect(io.stderr).toContain("Invalid context");
    expect(io.stderr).toContain("meeting, camera, email, report, qa");
  });

  it("fails clearly for empty input files", async () => {
    const cwd = await createTempProject();
    await writeFile(path.join(cwd, "empty.md"), "   ", "utf8");
    const io = createIo();

    const exitCode = await runCli(["generate", "empty.md", "--context", "camera"], {
      cwd,
      io: io.io,
      generate: async () => sampleVoicePacket,
    });

    expect(exitCode).toBe(2);
    expect(io.stderr).toContain("Input file is empty");
  });

  it("fails clearly when OPENAI_API_KEY is missing", async () => {
    const cwd = await createTempProject();
    await writeFile(path.join(cwd, "input.md"), "source text", "utf8");
    const io = createIo();

    const exitCode = await runCli(["generate", "input.md", "--context", "camera"], {
      cwd,
      io: io.io,
      env: {},
    });

    expect(exitCode).toBe(1);
    expect(io.stderr).toContain("OPENAI_API_KEY is missing");
  });

  it("fails clearly when the output directory cannot be created", async () => {
    const cwd = await createTempProject();
    await writeFile(path.join(cwd, "input.md"), "source text", "utf8");
    await writeFile(path.join(cwd, "out-file"), "already a file", "utf8");
    const io = createIo();

    const exitCode = await runCli(["generate", "input.md", "--context", "camera", "--out", "out-file"], {
      cwd,
      io: io.io,
      generate: async () => sampleVoicePacket,
    });

    expect(exitCode).toBe(1);
    expect(io.stderr).toContain("Could not write output");
  });
});
