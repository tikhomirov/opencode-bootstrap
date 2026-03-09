import { tool } from "@opencode-ai/plugin"
import fs from "node:fs/promises"
import path from "node:path"

const DEFAULT_LINES = 200
const DEFAULT_MAX_BYTES = 65536

export default tool({
  description: "Read the last lines of a log file without loading the whole file",
  args: {
    path: tool.schema.string().describe("Absolute or session-relative path to the log file"),
    lines: tool.schema.number().int().positive().optional().describe("How many trailing lines to return (default: 200)"),
    maxBytes: tool.schema.number().int().positive().optional().describe("How many bytes from the end of the file to read first (default: 65536)"),
  },
  async execute(args, context) {
    const target = path.isAbsolute(args.path)
      ? args.path
      : path.resolve(context.directory, args.path)

    const lines = args.lines ?? DEFAULT_LINES
    const maxBytes = args.maxBytes ?? DEFAULT_MAX_BYTES

    const handle = await fs.open(target, "r")

    try {
      const stat = await handle.stat()
      const bytesToRead = Math.min(stat.size, maxBytes)
      const offset = Math.max(0, stat.size - bytesToRead)
      const buffer = Buffer.alloc(bytesToRead)

      await handle.read(buffer, 0, bytesToRead, offset)

      const text = buffer.toString("utf8")
      const tail = text.split(/\r?\n/).slice(-lines).join("\n")

      return [
        `path: ${target}`,
        `size_bytes: ${stat.size}`,
        `read_from_offset: ${offset}`,
        `returned_lines: ${lines}`,
        "---",
        tail,
      ].join("\n")
    } finally {
      await handle.close()
    }
  },
})
