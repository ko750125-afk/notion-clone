import { spawn, execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, "..")
const nextCli = path.join(root, "node_modules", "next", "dist", "bin", "next")

function lockFileCandidates() {
  return [path.join(root, ".next", "dev", "lock"), path.join(root, ".next", "lock")]
}

function pidAlive(pid) {
  try {
    process.kill(pid, 0)
    return true
  } catch {
    return false
  }
}

function tasklistName(pid) {
  try {
    const out = execFileSync("tasklist", ["/FI", `PID eq ${pid}`, "/FO", "CSV", "/NH"], {
      encoding: "utf8",
    }).trim()
    if (!out || out.includes("정보:")) return ""
    const first = out.split("\n")[0] ?? ""
    return first.split(",")[0]?.replaceAll('"', "").trim() ?? ""
  } catch {
    return ""
  }
}

function reclaimDevLocks() {
  if (process.env.DEV_NO_RECLAIM === "1") {
    return
  }

  for (const lockFile of lockFileCandidates()) {
    if (!fs.existsSync(lockFile)) continue

    let info
    try {
      info = JSON.parse(fs.readFileSync(lockFile, "utf8"))
    } catch {
      continue
    }

    const pid = Number(info?.pid)
    if (!Number.isFinite(pid) || pid <= 0) continue

    const alive = pidAlive(pid)
    const procName = alive ? tasklistName(pid) : ""

    if (!alive) {
      try {
        fs.unlinkSync(lockFile)
      } catch {
        // ignore
      }
      continue
    }

    if (procName && !/^node(\.exe)?$/i.test(procName)) {
      continue
    }

    try {
      execFileSync("taskkill", ["/PID", String(pid), "/F"], { stdio: "inherit" })
    } catch {
      // ignore
    }

    try {
      fs.unlinkSync(lockFile)
    } catch {
      // lock may still be held briefly; next dev will retry or user re-runs
    }
  }
}

reclaimDevLocks()

const extraArgs = process.argv.slice(2)
const child = spawn(process.execPath, [nextCli, "dev", ...extraArgs], {
  stdio: "inherit",
  cwd: root,
  env: process.env,
  windowsHide: true,
})

child.on("exit", (code, signal) => {
  if (signal) process.exit(1)
  process.exit(code ?? 0)
})
