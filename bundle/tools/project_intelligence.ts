import { tool } from "@opencode-ai/plugin"
import fs from "node:fs/promises"
import path from "node:path"
import { spawn } from "node:child_process"

type JsonValue = null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue }

async function run(command: string, args: string[]): Promise<{ stdout: string; stderr: string }> {
  return await new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"] })
    const stdout: Buffer[] = []
    const stderr: Buffer[] = []

    child.stdout.on("data", (chunk) => stdout.push(Buffer.from(chunk)))
    child.stderr.on("data", (chunk) => stderr.push(Buffer.from(chunk)))
    child.on("error", reject)
    child.on("close", (code) => {
      const out = Buffer.concat(stdout).toString("utf8").trim()
      const err = Buffer.concat(stderr).toString("utf8").trim()

      if (code === 0) {
        resolve({ stdout: out, stderr: err })
        return
      }

      reject(new Error(err || `Command failed: ${command} ${args.join(" ")}`))
    })
  })
}

async function resolveProjectRoot(directory: string): Promise<string> {
  try {
    const result = await run("git", ["-C", directory, "rev-parse", "--show-toplevel"])
    if (result.stdout) {
      return result.stdout
    }
  } catch {
    // ignore and fall back to the current directory
  }

  return directory
}

function projectPaths(root: string) {
  const projectDir = path.join(root, ".opencode", "project")
  return {
    root,
    projectDir,
    profile: path.join(projectDir, "PROJECT_PROFILE.json"),
    rules: path.join(projectDir, "PROJECT_RULES.generated.md"),
    learned: path.join(projectDir, "LEARNED_RULES.generated.md"),
    patches: path.join(projectDir, "patches"),
    evolutions: path.join(projectDir, "evolutions"),
    loops: path.join(projectDir, "loops"),
    localConfig: path.join(root, "opencode.json"),
  }
}

async function ensureProjectLayout(root: string) {
  const paths = projectPaths(root)
  await fs.mkdir(paths.projectDir, { recursive: true })
  await fs.mkdir(paths.patches, { recursive: true })
  await fs.mkdir(paths.evolutions, { recursive: true })
  await fs.mkdir(paths.loops, { recursive: true })
  return paths
}

function dedupe<T>(items: T[]): T[] {
  return [...new Set(items)]
}

async function readLocalConfig(configPath: string): Promise<Record<string, JsonValue>> {
  try {
    const content = await fs.readFile(configPath, "utf8")
    const parsed = JSON.parse(content)
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, JsonValue>
    }
    throw new Error("Config root must be an object")
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return {}
    }
    throw error
  }
}

async function writeLocalConfig(configPath: string, config: Record<string, JsonValue>) {
  await fs.writeFile(configPath, `${JSON.stringify(config, null, 2)}\n`, "utf8")
}

async function ensureLocalInstructions(root: string) {
  const paths = projectPaths(root)
  const config = await readLocalConfig(paths.localConfig)

  const instructions = Array.isArray(config.instructions)
    ? (config.instructions.filter((value): value is string => typeof value === "string"))
    : []

  config.$schema = typeof config.$schema === "string"
    ? config.$schema
    : "https://opencode.ai/config.json"

  config.instructions = dedupe([
    ...instructions,
    ".opencode/project/PROJECT_RULES.generated.md",
    ".opencode/project/LEARNED_RULES.generated.md",
  ])

  await writeLocalConfig(paths.localConfig, config)
}

function sanitizeRelativeProjectPath(input: string): string {
  const normalized = path.posix.normalize(input.replace(/\\/g, "/"))
  if (!normalized || normalized === "." || normalized.startsWith("../") || normalized.includes("/../") || path.posix.isAbsolute(normalized)) {
    throw new Error(`Unsafe relative path: ${input}`)
  }
  return normalized
}

function timestampParts() {
  const now = new Date()
  const iso = now.toISOString()
  const compact = iso.replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z")
  return {
    iso,
    compact,
  }
}

function slugify(value: string): string {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)

  return slug || "patch"
}

export const status = tool({
  description: "Detect the current project root and report project-specific OpenCode overlay status",
  args: {},
  async execute(_args, context) {
    const root = await resolveProjectRoot(context.directory)
    const paths = projectPaths(root)
    const localConfig = await readLocalConfig(paths.localConfig)
    const instructions = Array.isArray(localConfig.instructions)
      ? localConfig.instructions.filter((value): value is string => typeof value === "string")
      : []

    const fileExists = async (filePath: string) => {
      try {
        await fs.access(filePath)
        return true
      } catch {
        return false
      }
    }

    return JSON.stringify({
      root,
      project_dir: paths.projectDir,
      profile_exists: await fileExists(paths.profile),
      rules_exists: await fileExists(paths.rules),
      learned_rules_exists: await fileExists(paths.learned),
      local_config_exists: await fileExists(paths.localConfig),
      local_instructions: instructions,
      expected_instruction_files: [
        ".opencode/project/PROJECT_RULES.generated.md",
        ".opencode/project/LEARNED_RULES.generated.md",
      ],
    }, null, 2)
  },
})

export const apply = tool({
  description: "Apply a structured project profile and generated project rules into the current repository",
  args: {
    profileJson: tool.schema.string().describe("Structured project profile JSON string"),
    rulesMarkdown: tool.schema.string().describe("Generated project rules markdown"),
    learnedRulesMarkdown: tool.schema.string().optional().describe("Optional learned rules markdown to write or replace"),
  },
  async execute(args, context) {
    const root = await resolveProjectRoot(context.directory)
    const paths = await ensureProjectLayout(root)
    const profile = JSON.parse(args.profileJson) as JsonValue

    await fs.writeFile(paths.profile, `${JSON.stringify(profile, null, 2)}\n`, "utf8")
    await fs.writeFile(paths.rules, `${args.rulesMarkdown.trim()}\n`, "utf8")

    const learnedContent = args.learnedRulesMarkdown?.trim() || [
      "# Learned Project Rules",
      "",
      "> Auto-generated project learning layer. Updated by `/ocb-evolve`.",
      "",
      "No learned rules yet.",
    ].join("\n")

    await fs.writeFile(paths.learned, `${learnedContent}\n`, "utf8")
    await ensureLocalInstructions(root)

    return JSON.stringify({
      root,
      written: [paths.profile, paths.rules, paths.learned, paths.localConfig],
    }, null, 2)
  },
})

export const artifact = tool({
  description: "Write a project workflow artifact under .opencode/project with a safe relative path",
  args: {
    relativePath: tool.schema.string().describe("Relative path under .opencode/project, for example PLAN.md or evolutions/2026-03-10.md"),
    content: tool.schema.string().describe("Artifact content to write"),
    append: tool.schema.boolean().optional().describe("Append instead of replace"),
  },
  async execute(args, context) {
    const root = await resolveProjectRoot(context.directory)
    const paths = await ensureProjectLayout(root)
    const relativePath = sanitizeRelativeProjectPath(args.relativePath)
    const filePath = path.join(paths.projectDir, relativePath)

    await fs.mkdir(path.dirname(filePath), { recursive: true })

    if (args.append) {
      await fs.appendFile(filePath, `${args.content}${args.content.endsWith("\n") ? "" : "\n"}`, "utf8")
    } else {
      await fs.writeFile(filePath, `${args.content.trim()}\n`, "utf8")
    }

    return JSON.stringify({ root, file: filePath, append: Boolean(args.append) }, null, 2)
  },
})

export const patch = tool({
  description: "Capture a bug-fix patch artifact under .opencode/project/patches for future project learning",
  args: {
    title: tool.schema.string().describe("Short patch title"),
    problem: tool.schema.string().describe("Observed problem or bug"),
    rootCause: tool.schema.string().describe("Confirmed root cause"),
    solution: tool.schema.string().describe("Implemented or recommended solution"),
    prevention: tool.schema.string().describe("Project-specific prevention rule"),
    severity: tool.schema.string().optional().describe("Optional severity label"),
    tags: tool.schema.array(tool.schema.string()).optional().describe("Optional tag list"),
    files: tool.schema.array(tool.schema.string()).optional().describe("Optional list of affected files"),
  },
  async execute(args, context) {
    const root = await resolveProjectRoot(context.directory)
    const paths = await ensureProjectLayout(root)
    const stamp = timestampParts()
    const fileName = `${stamp.compact}-${slugify(args.title)}.md`
    const filePath = path.join(paths.patches, fileName)

    const lines = [
      `# ${args.title}`,
      "",
      `**Date:** ${stamp.iso}`,
      `**Severity:** ${args.severity || "medium"}`,
      args.files && args.files.length ? `**Files:** ${args.files.join(", ")}` : null,
      "",
      "## Problem",
      args.problem.trim(),
      "",
      "## Root Cause",
      args.rootCause.trim(),
      "",
      "## Solution",
      args.solution.trim(),
      "",
      "## Prevention",
      args.prevention.trim(),
      "",
      "## Tags",
      args.tags && args.tags.length ? args.tags.map((tag) => `#${tag.replace(/^#+/, "")}`).join(" ") : "#project-learning",
      "",
    ].filter((line): line is string => line !== null)

    await fs.writeFile(filePath, `${lines.join("\n")}\n`, "utf8")

    return JSON.stringify({ root, patch: filePath }, null, 2)
  },
})
