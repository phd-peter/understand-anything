import "dotenv/config";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { generateVoicePacket } from "../src/ownit/generateVoicePacket";
import { renderVoicePacketMarkdown } from "../src/ownit/renderers/markdown";

const fixtures = [
  { name: "singapore-admin", file: "evals/fixtures/singapore-admin.md", context: "meeting" as const },
  { name: "youtube-transcript", file: "evals/fixtures/youtube-transcript.md", context: "camera" as const },
];

const snapshotDate = new Date("2026-06-10T00:00:00.000Z");

function assertPacketQuality(markdown: string): void {
  const required = [
    "First-Pass Understanding Packet",
    "ChatGPT Voice Mode Setup Prompt",
    "Post-Voice Judge Prompt",
    "Final Output Prompt",
    "Weak Spots",
    "Likely Questions",
    "hand-wave",
  ];

  const missing = required.filter((needle) => !markdown.includes(needle));
  if (missing.length > 0) {
    throw new Error(`Eval output is missing required markers: ${missing.join(", ")}`);
  }
}

async function main(): Promise<void> {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is required for pnpm eval.");
  }

  const snapshotsDir = "evals/snapshots";
  await mkdir(snapshotsDir, { recursive: true });

  for (const fixture of fixtures) {
    const sourceText = await readFile(fixture.file, "utf8");
    const packet = await generateVoicePacket({
      sourceText,
      context: fixture.context,
      now: () => snapshotDate,
    });
    const markdown = renderVoicePacketMarkdown(packet);
    assertPacketQuality(markdown);
    await writeFile(path.join(snapshotsDir, `${fixture.name}.md`), markdown, "utf8");
    await writeFile(path.join(snapshotsDir, `${fixture.name}.json`), `${JSON.stringify(packet, null, 2)}\n`, "utf8");
    console.log(`PASS ${fixture.name}`);
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
