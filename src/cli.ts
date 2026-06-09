import "dotenv/config";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { allowedContextsText, isOwnItContext, type OwnItContext } from "./ownit/context";
import {
  emptyInputError,
  inputReadFailedError,
  invalidContextError,
  isOwnItError,
  outputWriteFailedError,
  usageError,
} from "./ownit/errors";
import { generateVoicePacket, type GenerateVoicePacketOptions } from "./ownit/generateVoicePacket";
import { defaultOwnItModel } from "./ownit/openai/sourceModelClient";
import { renderVoicePacketJson } from "./ownit/renderers/json";
import { renderVoicePacketMarkdown } from "./ownit/renderers/markdown";
import type { VoicePacketV1 } from "./ownit/schema/voicePacket.v1";

interface CliIO {
  stdout: Pick<NodeJS.WriteStream, "write">;
  stderr: Pick<NodeJS.WriteStream, "write">;
}

interface CliOptions {
  env?: NodeJS.ProcessEnv;
  cwd?: string;
  io?: CliIO;
  generate?: (options: GenerateVoicePacketOptions) => Promise<VoicePacketV1>;
}

interface GenerateCommand {
  inputPath: string;
  context: OwnItContext;
  outDir: string;
  model?: string;
}

const helpText = `OwnIt Voice Packet CLI

Usage:
  pnpm ownit generate <input.md> --context <context> --out <dir> [--model <model>]

Contexts:
  ${allowedContextsText()}

Examples:
  pnpm ownit generate ./input.md --context camera --out ./out
  pnpm ownit generate ./email.md --context meeting --out ./out --model ${defaultOwnItModel}
`;

function parseGenerateCommand(args: string[]): GenerateCommand {
  const command = args[0];
  if (command !== "generate") {
    throw usageError(command ? `Unknown command: ${command}` : "Missing command.");
  }

  const inputPath = args[1];
  if (!inputPath || inputPath.startsWith("--")) {
    throw usageError("Missing input file path.");
  }

  let context: string | undefined;
  let outDir = "ownit-output";
  let model: string | undefined;

  for (let index = 2; index < args.length; index += 1) {
    const arg = args[index];
    const next = args[index + 1];

    if (arg === "--context") {
      context = next;
      index += 1;
      continue;
    }

    if (arg === "--out") {
      if (!next) throw usageError("--out requires a directory.");
      outDir = next;
      index += 1;
      continue;
    }

    if (arg === "--model") {
      if (!next) throw usageError("--model requires a model name.");
      model = next;
      index += 1;
      continue;
    }

    throw usageError(`Unknown option: ${arg ?? ""}`);
  }

  if (!isOwnItContext(context)) {
    throw invalidContextError(context);
  }

  return { inputPath, context, outDir, model };
}

async function readSourceFile(inputPath: string, cwd: string): Promise<string> {
  const resolvedPath = path.resolve(cwd, inputPath);

  try {
    const sourceText = await readFile(resolvedPath, "utf8");
    if (!sourceText.trim()) {
      throw emptyInputError(resolvedPath);
    }
    return sourceText;
  } catch (error) {
    if (isOwnItError(error)) throw error;
    throw inputReadFailedError(resolvedPath, error);
  }
}

async function writeOutputs(packet: VoicePacketV1, outDir: string, cwd: string): Promise<{
  markdownPath: string;
  jsonPath: string;
}> {
  const resolvedOutDir = path.resolve(cwd, outDir);
  const markdownPath = path.join(resolvedOutDir, "ownit-packet.md");
  const jsonPath = path.join(resolvedOutDir, "ownit-packet.json");

  try {
    await mkdir(resolvedOutDir, { recursive: true });
    await writeFile(markdownPath, renderVoicePacketMarkdown(packet), "utf8");
    await writeFile(jsonPath, renderVoicePacketJson(packet), "utf8");
  } catch (error) {
    throw outputWriteFailedError(resolvedOutDir, error);
  }

  return { markdownPath, jsonPath };
}

export async function runCli(args: string[], options: CliOptions = {}): Promise<number> {
  const io = options.io ?? { stdout: process.stdout, stderr: process.stderr };
  const env = options.env ?? process.env;
  const cwd = options.cwd ?? process.cwd();
  const generate = options.generate ?? generateVoicePacket;

  if (args.includes("--help") || args.includes("-h")) {
    io.stdout.write(`${helpText}\n`);
    return 0;
  }

  try {
    const command = parseGenerateCommand(args);
    const sourceText = await readSourceFile(command.inputPath, cwd);
    const packet = await generate({
      sourceText,
      context: command.context,
      model: command.model ?? env.OWNIT_MODEL,
      apiKey: env.OPENAI_API_KEY,
    });
    const outputs = await writeOutputs(packet, command.outDir, cwd);

    io.stdout.write(`OwnIt packet written:\n  ${outputs.markdownPath}\n  ${outputs.jsonPath}\n`);
    return 0;
  } catch (error) {
    if (isOwnItError(error)) {
      io.stderr.write(`${error.userMessage}\n`);
      if (env.OWNIT_DEBUG === "1" && error.debugCause) {
        io.stderr.write(`\nDebug cause:\n${String(error.debugCause)}\n`);
      }
      return error.exitCode;
    }

    io.stderr.write("Unexpected OwnIt failure. Rerun with OWNIT_DEBUG=1 for details.\n");
    if (env.OWNIT_DEBUG === "1") {
      io.stderr.write(`${error instanceof Error ? error.stack ?? error.message : String(error)}\n`);
    }
    return 1;
  }
}

const isDirectRun = process.argv[1] === fileURLToPath(import.meta.url);

if (isDirectRun) {
  runCli(process.argv.slice(2)).then((exitCode) => {
    process.exitCode = exitCode;
  });
}
