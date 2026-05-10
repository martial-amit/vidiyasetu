"use server";

import { runTaskCached, type AiTask, type AiTaskResult } from "@/lib/ai-assistant";

function tinyDelay(ms = 600) {
  return new Promise<void>((r) => setTimeout(r, ms + Math.random() * 600));
}

/**
 * Run an AI Teacher Assistant task. Cached per-process so repeating an
 * identical request is instant — important for demos.
 *
 * If `ANTHROPIC_API_KEY` is set the work goes to Claude; otherwise it
 * falls back to the deterministic mock generators.
 */
export async function runAiTask(task: AiTask): Promise<AiTaskResult> {
  // Demo realism: simulate network latency for the first generation.
  await tinyDelay();
  return runTaskCached(task);
}
