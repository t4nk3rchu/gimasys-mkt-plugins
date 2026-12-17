#!/usr/bin/env node
import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const REPO = "t4nk3rchu/gimasys-mkt-plugins";
const RELEASE_TAG = "connector-v4.2.0";

// Pinned SHA-256 per asset: a replaced or tampered release file is refused. Update with each new release tag.
const ASSET_BY_PLATFORM = {
  win32: { name: "gms-connector-windows-x64.exe", sha256: "be024509a878afb62569596df2ab3ff98dc4cb4931385bbb93d35ea22d513c98" },
  darwin: { name: "gms-connector-macos-universal", sha256: "3f874cf4267a20130a62ca70c580170975d54e1e008a506423cd1fd476911875" },
};

const { name: asset, sha256: expectedSha } = ASSET_BY_PLATFORM[process.platform] || {};
if (!asset) {
  console.error(`[gms-connector] Unsupported platform: ${process.platform}`);
  process.exit(1);
}

const cacheDir = path.join(os.homedir(), ".cache", "gimasys-mkt", "bin", RELEASE_TAG);
// File name carries the hash: a new build never overwrites a binary another session is running (Windows locks it).
const binPath = path.join(cacheDir, `${expectedSha.slice(0, 12)}-${asset}`);

const sha256 = (buf) => crypto.createHash("sha256").update(buf).digest("hex");

async function ensureBinary() {
  if (fs.existsSync(binPath) && sha256(fs.readFileSync(binPath)) === expectedSha) {
    return;
  }

  fs.mkdirSync(cacheDir, { recursive: true });
  const url = `https://github.com/${REPO}/releases/download/${RELEASE_TAG}/${asset}`;
  console.error(`[gms-connector] Downloading ${asset} (${RELEASE_TAG})...`);

  const res = await fetch(url, { redirect: "follow" });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} downloading ${url}`);
  }

  const tmpPath = `${binPath}.tmp-${process.pid}`;
  const buf = Buffer.from(await res.arrayBuffer());
  const got = sha256(buf);
  if (got !== expectedSha) {
    throw new Error(`Checksum mismatch for ${asset}: expected ${expectedSha}, got ${got}. Refusing to run.`);
  }
  fs.writeFileSync(tmpPath, buf);
  if (process.platform !== "win32") {
    fs.chmodSync(tmpPath, 0o755);
  }
  try {
    fs.renameSync(tmpPath, binPath);
  } catch (err) {
    // Another launcher finished first; keep its copy if it is the right one.
    fs.rmSync(tmpPath, { force: true });
    if (!(fs.existsSync(binPath) && sha256(fs.readFileSync(binPath)) === expectedSha)) throw err;
  }
  console.error(`[gms-connector] Cached at ${binPath} (${buf.length} bytes)`);
}

await ensureBinary();

const child = spawn(binPath, ["--stdio"], { stdio: "inherit" });
for (const sig of ["SIGINT", "SIGTERM"]) {
  process.on(sig, () => {
    if (!child.killed) child.kill(sig);
  });
}
child.on("error", (err) => {
  console.error(`[gms-connector] Failed to start ${binPath}:`, err);
  process.exit(1);
});
child.on("exit", (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  process.exit(code ?? 0);
});
