import { tool } from "@opencode-ai/plugin"
import fs from "node:fs/promises"
import path from "node:path"
import { spawn } from "node:child_process"

type JsonValue = null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue }

async function run(command: string, args: string[]): Promise<string> {
  return await new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"] })
    const stdout: Buffer[] = []
    const stderr: Buffer[] = []

    child.stdout.on("data", (chunk) => stdout.push(Buffer.from(chunk)))
    child.stderr.on("data", (chunk) => stderr.push(Buffer.from(chunk)))
    child.on("error", reject)
    child.on("close", (code) => {
      if (code === 0) {
        resolve(Buffer.concat(stdout).toString("utf8").trim())
        return
      }

      reject(new Error(Buffer.concat(stderr).toString("utf8").trim() || `Command failed: ${command} ${args.join(" ")}`))
    })
  })
}

async function resolveProjectRoot(directory: string): Promise<string> {
  try {
    const root = await run("git", ["-C", directory, "rev-parse", "--show-toplevel"])
    if (root) {
      return root
    }
  } catch {
    // fall through
  }

  return directory
}

function sanitizeAlias(alias: string): string {
  const normalized = alias.trim().toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "")
  if (!normalized) {
    throw new Error("Loop alias cannot be empty")
  }
  return normalized.slice(0, 80)
}

function loopPaths(root: string) {
  const base = path.join(root, ".opencode", "project", "loops")
  return {
    base,
    current: path.join(base, "current.json"),
  }
}

async function ensureLoopBase(root: string) {
  const paths = loopPaths(root)
  await fs.mkdir(paths.base, { recursive: true })
  return paths
}

async function readJsonFile(filePath: string): Promise<Record<string, JsonValue> | null> {
  try {
    const raw = await fs.readFile(filePath, "utf8")
    const parsed = JSON.parse(raw)
    return parsed as Record<string, JsonValue>
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return null
    }
    throw error
  }
}

async function writeJsonFile(filePath: string, value: JsonValue) {
  await fs.mkdir(path.dirname(filePath), { recursive: true })
  await fs.writeFile(filePath, `${JSON.stringify(value, null, 2)}\n`, "utf8")
}

function deepMerge(target: JsonValue, patch: JsonValue): JsonValue {
  if (Array.isArray(target) || Array.isArray(patch) || target === null || patch === null || typeof target !== "object" || typeof patch !== "object") {
    return patch
  }

  const result: Record<string, JsonValue> = { ...(target as Record<string, JsonValue>) }
  for (const [key, value] of Object.entries(patch as Record<string, JsonValue>)) {
    if (key in result) {
      result[key] = deepMerge(result[key], value)
    } else {
      result[key] = value
    }
  }
  return result
}

function nowIso() {
  return new Date().toISOString()
}

function eventLine(params: {
  runId: string
  iteration: number
  phase: string
  step: string
  event: string
  status: string
  payload: JsonValue
}) {
  return JSON.stringify({ ts: nowIso(), ...params })
}

async function resolveAlias(root: string, alias?: string): Promise<string> {
  if (alias) {
    return sanitizeAlias(alias)
  }

  const current = await readJsonFile(loopPaths(root).current)
  const activeAlias = current?.task_alias
  if (typeof activeAlias === "string" && activeAlias) {
    return activeAlias
  }

  throw new Error("No active loop found. Provide an alias or start a new loop.")
}

function runFile(root: string, alias: string) {
  return path.join(loopPaths(root).base, alias, "run.json")
}

function historyFile(root: string, alias: string) {
  return path.join(loopPaths(root).base, alias, "history.jsonl")
}

function artifactFile(root: string, alias: string) {
  return path.join(loopPaths(root).base, alias, "artifact.md")
}

export const start = tool({
  description: "Start a bounded loop run with persisted state for the current project",
  args: {
    alias: tool.schema.string().describe("Short loop alias"),
    taskPrompt: tool.schema.string().describe("Task prompt for the loop"),
    idealResult: tool.schema.string().optional().describe("Optional ideal result description"),
    maxIterations: tool.schema.number().int().positive().optional().describe("Maximum iterations, default 4"),
    criteriaJson: tool.schema.string().describe("Confirmed criteria JSON string"),
  },
  async execute(args, context) {
    const root = await resolveProjectRoot(context.directory)
    const paths = await ensureLoopBase(root)
    const alias = sanitizeAlias(args.alias)
    const current = await readJsonFile(paths.current)

    if (current?.status === "running") {
      throw new Error(`A loop is already running: ${String(current.task_alias || current.active_run_id || "unknown")}`)
    }

    const runId = `${alias}-${Date.now()}`
    const runDir = path.join(paths.base, alias)
    const runPath = runFile(root, alias)
    const historyPath = historyFile(root, alias)
    const artifactPath = artifactFile(root, alias)

    if (await readJsonFile(runPath)) {
      throw new Error(`Loop alias already exists: ${alias}. Clean it first or choose another alias.`)
    }

    await fs.mkdir(runDir, { recursive: true })

    const runState = {
      run_id: runId,
      task_alias: alias,
      status: "running",
      iteration: 1,
      max_iterations: args.maxIterations ?? 4,
      phase: "PLAN",
      current_step: "PLAN",
      task: {
        prompt: args.taskPrompt,
        ideal_result: args.idealResult ?? "",
      },
      criteria: JSON.parse(args.criteriaJson),
      evaluation: null,
      critique: null,
      stop: {
        passed: false,
        reason: "",
      },
      last_score: 0,
      stagnation_count: 0,
      created_at: nowIso(),
      updated_at: nowIso(),
    }

    await writeJsonFile(runPath, runState)
    await writeJsonFile(paths.current, {
      active_run_id: runId,
      task_alias: alias,
      status: "running",
      updated_at: nowIso(),
    })
    await fs.writeFile(historyPath, `${eventLine({
      runId,
      iteration: 1,
      phase: "PLAN",
      step: "START",
      event: "run_started",
      status: "ok",
      payload: { task: args.taskPrompt },
    })}\n`, "utf8")
    await fs.writeFile(artifactPath, "", "utf8")

    return JSON.stringify({ root, alias, run_id: runId, run: runPath, history: historyPath, artifact: artifactPath }, null, 2)
  },
})

export const status = tool({
  description: "Read loop run status for the current project or for a specific alias",
  args: {
    alias: tool.schema.string().optional().describe("Optional loop alias"),
  },
  async execute(args, context) {
    const root = await resolveProjectRoot(context.directory)
    const alias = await resolveAlias(root, args.alias)
    const run = await readJsonFile(runFile(root, alias))
    if (!run) {
      throw new Error(`Loop run not found for alias: ${alias}`)
    }
    return JSON.stringify({ root, alias, run }, null, 2)
  },
})

export const list = tool({
  description: "List loop runs for the current project",
  args: {},
  async execute(_args, context) {
    const root = await resolveProjectRoot(context.directory)
    const paths = await ensureLoopBase(root)
    const entries = await fs.readdir(paths.base, { withFileTypes: true })
    const runs: Array<Record<string, JsonValue>> = []

    for (const entry of entries) {
      if (!entry.isDirectory()) {
        continue
      }
      const alias = entry.name
      const run = await readJsonFile(runFile(root, alias))
      if (!run) {
        continue
      }
      runs.push({
        alias,
        status: run.status ?? "unknown",
        iteration: run.iteration ?? 0,
        phase: run.phase ?? "",
        updated_at: run.updated_at ?? "",
      })
    }

    return JSON.stringify({ root, runs }, null, 2)
  },
})

export const update = tool({
  description: "Patch loop run state and append a history event if needed",
  args: {
    alias: tool.schema.string().optional().describe("Optional loop alias; defaults to the active loop"),
    patchJson: tool.schema.string().describe("JSON patch to merge into run.json"),
    event: tool.schema.string().optional().describe("Optional history event name"),
    eventStatus: tool.schema.string().optional().describe("Optional event status"),
    payloadJson: tool.schema.string().optional().describe("Optional JSON payload for the history event"),
  },
  async execute(args, context) {
    const root = await resolveProjectRoot(context.directory)
    const alias = await resolveAlias(root, args.alias)
    const runPath = runFile(root, alias)
    const existing = await readJsonFile(runPath)
    if (!existing) {
      throw new Error(`Loop run not found for alias: ${alias}`)
    }

    const patch = JSON.parse(args.patchJson) as JsonValue
    const merged = deepMerge(existing, patch) as Record<string, JsonValue>
    merged.updated_at = nowIso()
    await writeJsonFile(runPath, merged)

    if (args.event) {
      const payload = args.payloadJson ? (JSON.parse(args.payloadJson) as JsonValue) : patch
      const line = eventLine({
        runId: String(merged.run_id || alias),
        iteration: Number(merged.iteration || 0),
        phase: String(merged.phase || ""),
        step: String(merged.current_step || ""),
        event: args.event,
        status: args.eventStatus || "ok",
        payload,
      })
      await fs.appendFile(historyFile(root, alias), `${line}\n`, "utf8")
    }

    return JSON.stringify({ root, alias, run: runPath }, null, 2)
  },
})

export const artifact = tool({
  description: "Write or append the current loop artifact for the active or specified loop",
  args: {
    alias: tool.schema.string().optional().describe("Optional loop alias; defaults to the active loop"),
    content: tool.schema.string().describe("Artifact content"),
    append: tool.schema.boolean().optional().describe("Append instead of replace"),
  },
  async execute(args, context) {
    const root = await resolveProjectRoot(context.directory)
    const alias = await resolveAlias(root, args.alias)
    const artifactPath = artifactFile(root, alias)
    await fs.mkdir(path.dirname(artifactPath), { recursive: true })

    if (args.append) {
      await fs.appendFile(artifactPath, `${args.content}${args.content.endsWith("\n") ? "" : "\n"}`, "utf8")
    } else {
      await fs.writeFile(artifactPath, `${args.content.trim()}\n`, "utf8")
    }

    return JSON.stringify({ root, alias, artifact: artifactPath, append: Boolean(args.append) }, null, 2)
  },
})

export const history = tool({
  description: "Read recent loop history events for the active or specified loop",
  args: {
    alias: tool.schema.string().optional().describe("Optional loop alias; defaults to the active loop"),
    lines: tool.schema.number().int().positive().optional().describe("How many recent history lines to return"),
  },
  async execute(args, context) {
    const root = await resolveProjectRoot(context.directory)
    const alias = await resolveAlias(root, args.alias)
    const filePath = historyFile(root, alias)
    const content = await fs.readFile(filePath, "utf8")
    const lines = content.trim().split(/\r?\n/)
    const limit = args.lines ?? 20
    return lines.slice(-limit).join("\n")
  },
})

export const stop = tool({
  description: "Stop the active or specified loop and clear current.json when appropriate",
  args: {
    alias: tool.schema.string().optional().describe("Optional loop alias; defaults to the active loop"),
    reason: tool.schema.string().describe("Stop reason"),
    finalStatus: tool.schema.string().optional().describe("Optional terminal status, default stopped"),
  },
  async execute(args, context) {
    const root = await resolveProjectRoot(context.directory)
    const paths = await ensureLoopBase(root)
    const alias = await resolveAlias(root, args.alias)
    const runPath = runFile(root, alias)
    const existing = await readJsonFile(runPath)
    if (!existing) {
      throw new Error(`Loop run not found for alias: ${alias}`)
    }

    const status = args.finalStatus || "stopped"
    const updated = deepMerge(existing, {
      status,
      stop: {
        passed: status === "completed",
        reason: args.reason,
      },
      updated_at: nowIso(),
    }) as Record<string, JsonValue>

    await writeJsonFile(runPath, updated)
    await fs.appendFile(historyFile(root, alias), `${eventLine({
      runId: String(updated.run_id || alias),
      iteration: Number(updated.iteration || 0),
      phase: String(updated.phase || ""),
      step: String(updated.current_step || ""),
      event: "stopped",
      status,
      payload: { reason: args.reason },
    })}\n`, "utf8")

    const current = await readJsonFile(paths.current)
    if (current?.task_alias === alias) {
      await fs.rm(paths.current, { force: true })
    }

    return JSON.stringify({ root, alias, status, reason: args.reason }, null, 2)
  },
})

export const clean = tool({
  description: "Remove stopped or completed loop state for a specific alias or for all non-running loops",
  args: {
    alias: tool.schema.string().optional().describe("Optional loop alias"),
    all: tool.schema.boolean().optional().describe("Remove all non-running loops"),
  },
  async execute(args, context) {
    const root = await resolveProjectRoot(context.directory)
    const paths = await ensureLoopBase(root)

    if (args.all) {
      const entries = await fs.readdir(paths.base, { withFileTypes: true })
      const removed: string[] = []
      for (const entry of entries) {
        if (!entry.isDirectory()) {
          continue
        }
        const alias = entry.name
        const run = await readJsonFile(runFile(root, alias))
        if (run?.status === "running") {
          continue
        }
        await fs.rm(path.join(paths.base, alias), { recursive: true, force: true })
        removed.push(alias)
      }
      return JSON.stringify({ root, removed }, null, 2)
    }

    const alias = await resolveAlias(root, args.alias)
    const run = await readJsonFile(runFile(root, alias))
    if (run?.status === "running") {
      throw new Error(`Cannot clean a running loop: ${alias}`)
    }
    await fs.rm(path.join(paths.base, alias), { recursive: true, force: true })
    return JSON.stringify({ root, removed: [alias] }, null, 2)
  },
})
