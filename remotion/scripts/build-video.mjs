import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const REMOTION_CLI = path.join(ROOT, "node_modules", "@remotion", "cli", "remotion-cli.js");
const OUT_DIR = path.join(ROOT, "remotion", "out");
const SEQ_OUT_DIR = path.join(ROOT, "public", "sequence", "drive");
const VIDEOS_DIR = path.join(ROOT, "public", "videos");
const IMAGES_DIR = path.join(ROOT, "public", "images");
const MASTER_MP4 = path.join(OUT_DIR, "kontur-drive-master.mp4");
const FINAL_MP4 = path.join(VIDEOS_DIR, "kontur-drive.mp4");
const FINAL_WEBM = path.join(VIDEOS_DIR, "kontur-drive.webm");
const FINAL_POSTER = path.join(IMAGES_DIR, "drive-poster.jpg");

function findBrowserExecutable() {
  const localAppData = process.env.LOCALAPPDATA;
  if (!localAppData) return null;
  const pwDir = path.join(localAppData, "ms-playwright");
  if (!fs.existsSync(pwDir)) return null;
  const entries = fs
    .readdirSync(pwDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name.startsWith("chromium-"))
    .sort((a, b) => b.name.localeCompare(a.name));
  for (const dir of entries) {
    const candidate = path.join(pwDir, dir.name, "chrome-win64", "chrome.exe");
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
}

function findFfmpegExecutable() {
  const winCompositor = path.join(
    ROOT,
    "node_modules",
    "@remotion",
    "compositor-win32-x64-msvc",
    "ffmpeg.exe",
  );
  if (fs.existsSync(winCompositor)) return winCompositor;

  const nm = path.join(ROOT, "node_modules", "@remotion");
  if (fs.existsSync(nm)) {
    for (const sub of fs.readdirSync(nm)) {
      if (sub.startsWith("compositor-")) {
        for (const bin of ["ffmpeg.exe", "ffmpeg"]) {
          const candidate = path.join(nm, sub, bin);
          if (fs.existsSync(candidate)) return candidate;
        }
      }
    }
  }
  return "ffmpeg";
}

function run(cmd, args) {
  console.log(`> ${path.basename(cmd)} ${args.join(" ")}`);
  execFileSync(cmd, args, { cwd: ROOT, stdio: "inherit" });
}

function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(VIDEOS_DIR, { recursive: true });
  fs.mkdirSync(IMAGES_DIR, { recursive: true });
  fs.rmSync(SEQ_OUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(SEQ_OUT_DIR, { recursive: true });

  const browser = findBrowserExecutable();
  const ffmpeg = findFfmpegExecutable();
  const browserArgs = browser ? [`--browser-executable=${browser}`] : [];

  console.log(`Using Chromium: ${browser ?? "Remotion bundled"}`);
  console.log(`Using FFmpeg:   ${ffmpeg}`);

  // 1. Remotion master H.264 render
  run(process.execPath, [
    REMOTION_CLI,
    "render",
    "remotion/index.ts",
    "KonturDrive",
    MASTER_MP4,
    "--public-dir=public",
    "--codec=h264",
    "--crf=16",
    "--pixel-format=yuv420p",
    "--overwrite",
    ...browserArgs,
  ]);

  // 2. FFmpeg 96 JPEG frames for smooth canvas scroll scrubbing
  run(ffmpeg, [
    "-y",
    "-i",
    MASTER_MP4,
    "-vf",
    "scale=1280:-2",
    "-c:v",
    "mjpeg",
    "-q:v",
    "4",
    "-an",
    path.join(SEQ_OUT_DIR, "frame_%04d.jpg"),
  ]);

  const frameFiles = fs
    .readdirSync(SEQ_OUT_DIR)
    .filter((f) => f.toLowerCase().endsWith(".jpg"))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  if (frameFiles.length !== 96) {
    throw new Error(`Expected 96 JPEG sequence frames, got ${frameFiles.length}`);
  }

  let seqBytes = 0;
  for (const f of frameFiles) {
    seqBytes += fs.statSync(path.join(SEQ_OUT_DIR, f)).size;
  }

  // 3. FFmpeg scroll-friendly MP4 (+faststart, short GOP -g 5)
  run(ffmpeg, [
    "-y",
    "-i",
    MASTER_MP4,
    "-vf",
    "scale=1280:-2",
    "-c:v",
    "libx264",
    "-preset",
    "medium",
    "-crf",
    "21",
    "-g",
    "5",
    "-keyint_min",
    "5",
    "-sc_threshold",
    "0",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    "-an",
    FINAL_MP4,
  ]);

  // 4. FFmpeg VP9 WebM (short GOP -g 5)
  run(ffmpeg, [
    "-y",
    "-i",
    MASTER_MP4,
    "-vf",
    "scale=1280:-2",
    "-c:v",
    "libvpx-vp9",
    "-b:v",
    "0",
    "-crf",
    "32",
    "-g",
    "5",
    "-an",
    FINAL_WEBM,
  ]);

  // 5. FFmpeg poster frame (1.58s - frame 38 laser scan telemetry)
  run(ffmpeg, [
    "-y",
    "-ss",
    "1.58",
    "-i",
    MASTER_MP4,
    "-vf",
    "scale=1280:-2",
    "-vframes",
    "1",
    "-q:v",
    "2",
    FINAL_POSTER,
  ]);

  console.log("\n=== Video build summary ===");
  console.log(`MP4:    ${FINAL_MP4} (${fs.statSync(FINAL_MP4).size} bytes)`);
  console.log(`WebM:   ${FINAL_WEBM} (${fs.statSync(FINAL_WEBM).size} bytes)`);
  console.log(`Poster: ${FINAL_POSTER} (${fs.statSync(FINAL_POSTER).size} bytes)`);
  console.log(
    `Frames: ${frameFiles.length} JPEG files in ${SEQ_OUT_DIR} (${(seqBytes / (1024 * 1024)).toFixed(2)} MB total)`,
  );
}

main();
