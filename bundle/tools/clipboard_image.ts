import { tool } from "@opencode-ai/plugin"
import fs from "node:fs/promises"
import path from "node:path"
import { spawn } from "node:child_process"

type Candidate =
  | {
      name: string
      mode: "stdout"
      command: string
      args: string[]
    }
  | {
      name: string
      mode: "file"
      command: string
      args: string[]
    }

async function run(command: string, args: string[]): Promise<{ stdout: Buffer; stderr: Buffer }> {
  return await new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"] })
    const stdout: Buffer[] = []
    const stderr: Buffer[] = []

    child.stdout.on("data", (chunk) => stdout.push(Buffer.from(chunk)))
    child.stderr.on("data", (chunk) => stderr.push(Buffer.from(chunk)))
    child.on("error", reject)
    child.on("close", (code) => {
      if (code === 0) {
        resolve({ stdout: Buffer.concat(stdout), stderr: Buffer.concat(stderr) })
        return
      }

      reject(
        new Error(
          Buffer.concat(stderr).toString("utf8") || `Command failed: ${command} ${args.join(" ")}`,
        ),
      )
    })
  })
}

async function commandExists(command: string): Promise<boolean> {
  try {
    await run("sh", ["-c", `command -v ${command}`])
    return true
  } catch {
    return false
  }
}

async function getCandidates(target: string): Promise<Candidate[]> {
  const candidates: Candidate[] = []
  const isMac = process.platform === "darwin"
  const isLinux = process.platform === "linux"

  if (isMac && (await commandExists("pngpaste"))) {
    candidates.push({
      name: "pngpaste",
      mode: "file",
      command: "pngpaste",
      args: [target],
    })
  }

  if (isLinux && (await commandExists("wl-paste"))) {
    candidates.push({
      name: "wl-paste",
      mode: "stdout",
      command: "wl-paste",
      args: ["--no-newline", "--type", "image/png"],
    })
  }

  if (isLinux && (await commandExists("xclip"))) {
    candidates.push({
      name: "xclip",
      mode: "stdout",
      command: "xclip",
      args: ["-selection", "clipboard", "-t", "image/png", "-o"],
    })
  }

  return candidates
}

export default tool({
  description: "Save an image from the system clipboard to a file if a clipboard utility is available",
  args: {
    outputPath: tool.schema.string().optional().describe("Optional absolute or session-relative output path for the saved image"),
  },
  async execute(args, context) {
    const defaultName = `clipboard-${Date.now()}.png`
    const target = args.outputPath
      ? (path.isAbsolute(args.outputPath)
          ? args.outputPath
          : path.resolve(context.directory, args.outputPath))
      : path.resolve(context.directory, ".opencode", "tmp", defaultName)

    await fs.mkdir(path.dirname(target), { recursive: true })

    const candidates = await getCandidates(target)

    if (candidates.length === 0) {
      const hints = [
        "No supported clipboard utility was found.",
        "Supported helpers:",
        "- Linux X11: xclip",
        "- Linux Wayland: wl-paste via wl-clipboard",
        "- macOS: pngpaste",
        "WSL is supported for bootstrap, but clipboard image support may still require a companion extension or manual save-to-file flow.",
      ]

      return hints.join("\n")
    }

    const errors: string[] = []

    for (const candidate of candidates) {
      try {
        if (candidate.mode === "file") {
          await run(candidate.command, candidate.args)

          return [
            `saved: ${target}`,
            `source: ${candidate.name}`,
            "You can now attach this file to an OpenCode prompt or inspect it directly.",
          ].join("\n")
        }

        const result = await run(candidate.command, candidate.args)

        if (!result.stdout.length) {
          errors.push(`${candidate.name}: clipboard did not return image data`)
          continue
        }

        await fs.writeFile(target, result.stdout)

        return [
          `saved: ${target}`,
          `source: ${candidate.name}`,
          "You can now attach this file to an OpenCode prompt or inspect it directly.",
        ].join("\n")
      } catch (error) {
        errors.push(`${candidate.name}: ${(error as Error).message}`)
      }
    }

    return [
      "Failed to save an image from the clipboard.",
      "Possible reasons:",
      "- clipboard does not currently contain an image",
      "- the desktop session does not expose image clipboard data to the terminal",
      "- the clipboard helper is installed but incompatible with the current session",
      "Details:",
      ...errors,
    ].join("\n")
  },
})
