#!/usr/bin/env node
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import { chromium } from "playwright";
import { serve } from "./server.mjs";
import { validateScene } from "../src/scene.js";

const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    out: { type: "string", short: "o", default: "out/video.mp4" },
    still: { type: "string" },
    help: { type: "boolean", short: "h" }
  }
});

if (options.help || !positionals[0]) {
  console.log(
    "Usage: node scripts/render.mjs <scene.json> [-o out.mp4]\n" +
    "       node scripts/render.mjs <scene.json> --still <seconds> -o frame.png"
  );
  process.exit(options.help ? 0 : 1);
}

const scenePath = path.resolve(positionals[0]);
const outputPath = path.resolve(options.out);
const spec = validateScene(JSON.parse(await readFile(scenePath, "utf8")));
const renderStill = options.still !== undefined;

if (renderStill) {
  const stillTime = Number(options.still);
  if (!Number.isFinite(stillTime) || stillTime < 0 || stillTime > (spec.duration ?? 6)) {
    throw new Error("--still must be a finite time between 0 and the scene duration");
  }
  if (path.extname(outputPath).toLowerCase() !== ".png") {
    throw new Error("Still frames are PNG files; use an output path ending in .png");
  }
} else if (path.extname(outputPath).toLowerCase() !== ".mp4") {
  throw new Error("Video output must use the .mp4 extension");
}

await mkdir(path.dirname(outputPath), { recursive: true });
const server = await serve(path.dirname(scenePath));
let browser;

try {
  browser = await chromium.launch({
    headless: true,
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
  });

  const page = await browser.newPage({
    viewport: { width: spec.width ?? 1920, height: spec.height ?? 1080 },
    deviceScaleFactor: 1
  });
  page.on("console", message => {
    if (message.type() === "error") console.error("[page]", message.text());
  });
  page.on("pageerror", error => console.error("[page error]", error.message));

  const sceneUrl = `http://127.0.0.1:${server.address().port}/?headless=1&scene=/scene/${encodeURIComponent(path.basename(scenePath))}`;
  await page.goto(sceneUrl, { waitUntil: "networkidle" });
  await page.waitForFunction(() => window.inkstorm || window.inkstormError, null, { timeout: 60000 });

  const info = await page.evaluate(() => window.inkstormError
    ? { error: window.inkstormError }
    : { fps: inkstorm.fps, duration: inkstorm.duration, width: inkstorm.width, height: inkstorm.height });
  if (info.error) throw new Error(info.error);

  const frame = async time => {
    const dataUrl = await page.evaluate(value => {
      inkstorm.renderAt(value);
      return document.getElementById("c").toDataURL("image/png");
    }, time);
    return Buffer.from(dataUrl.split(",")[1], "base64");
  };

  if (renderStill) {
    await writeFile(outputPath, await frame(Number(options.still)));
  } else {
    const totalFrames = Math.round(info.duration * info.fps);
    const ffmpeg = spawn("ffmpeg", [
      "-y", "-loglevel", "error",
      "-f", "image2pipe", "-framerate", String(info.fps), "-i", "-",
      "-vf", "pad=ceil(iw/2)*2:ceil(ih/2)*2",
      "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p",
      "-movflags", "+faststart", outputPath
    ], { stdio: ["pipe", "inherit", "inherit"] });

    const finished = new Promise((resolve, reject) => {
      ffmpeg.once("error", reject);
      ffmpeg.once("close", code => code === 0 ? resolve() : reject(new Error(`ffmpeg exited with code ${code}`)));
    });
    finished.catch(() => {});

    try {
      for (let index = 0; index < totalFrames; index++) {
        const image = await frame(index / info.fps);
        if (!ffmpeg.stdin.write(image)) {
          await Promise.race([once(ffmpeg.stdin, "drain"), finished]);
        }
        if (index % info.fps === 0) console.log(`frame ${index}/${totalFrames}`);
      }
      ffmpeg.stdin.end();
      await finished;
    } catch (error) {
      ffmpeg.stdin.destroy();
      ffmpeg.kill("SIGTERM");
      throw error;
    }
  }

  console.log("wrote", outputPath);
} finally {
  if (browser) await browser.close();
  server.close();
}
