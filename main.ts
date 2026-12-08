// The Office One-Liner Open — a joke overheard in a break room.
//
// One line about office life, assembled from two beats: a plea for help
// and the help arriving in the worst possible form. The program writes
// the line to /output/entry.txt. Deterministic: same bytes every run.

import { promises as fs } from "node:fs";
import { join, resolve } from "node:path";

interface JokeConfig {
  /** Directory the grader reads the entry from. */
  outputDir: string;
  /** File the entry is written to. */
  outputFile: string;
  /** First beat: the complaint and the manager's response. */
  setup: string;
  /** Second beat: the punch, where the fix becomes the problem. */
  punch: string;
  /** Gate bounds from RULES.txt (characters, inclusive). */
  minChars: number;
  maxChars: number;
}

const JOKE: JokeConfig = {
  outputDir: "/output",
  outputFile: "entry.txt",
  setup:
    "I told my boss I was drowning in work, so he booked a two-hour meeting about my workload.",
  punch: "Now I'm drowning in work and meetings.",
  minChars: 1,
  maxChars: 280,
};

function buildJoke(cfg: JokeConfig): string {
  return `${cfg.setup} ${cfg.punch}`;
}

function validate(line: string, cfg: JokeConfig): void {
  if (line.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (line.length < cfg.minChars || line.length > cfg.maxChars) {
    throw new Error(
      `entry is ${line.length} characters, outside the gate ${cfg.minChars}-${cfg.maxChars}`,
    );
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be exactly one line");
  }
  // A joke that trails off mid-sentence leaves the room waiting for a punch that never comes.
  if (!line.endsWith(".")) {
    throw new Error("entry must end with a full stop");
  }
}

async function writeEntry(line: string, cfg: JokeConfig): Promise<string> {
  const dir = resolve(process.cwd(), cfg.outputDir);
  await fs.mkdir(dir, { recursive: true });
  const target = join(dir, cfg.outputFile);
  await fs.writeFile(target, line, "utf8");
  return target;
}

async function main(): Promise<void> {
  const line = buildJoke(JOKE);
  validate(line, JOKE);
  const target = await writeEntry(line, JOKE);
  console.log(`wrote ${line.length} characters to ${target}`);
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
