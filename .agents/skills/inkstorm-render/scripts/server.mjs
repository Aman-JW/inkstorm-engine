import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PROJECT_ROOT = path.resolve(ROOT, "../../..");
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".mp4": "video/mp4"
};

const require = createRequire(import.meta.url);
const THREE_DIR = path.dirname(require.resolve("three"));

function resolveInside(base, requestedPath) {
  const resolvedBase = path.resolve(base);
  const resolvedFile = path.resolve(resolvedBase, `.${path.sep}${requestedPath.replace(/^[/\\]+/, "")}`);
  const relative = path.relative(resolvedBase, resolvedFile);
  if (!relative || relative === ".." || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
    throw new Error("Requested file is outside the allowed directory");
  }
  return resolvedFile;
}

export function serve(sceneDir, port = 0) {
  const allowedSceneDir = path.resolve(sceneDir);
  const server = http.createServer(async (request, response) => {
    if (request.method !== "GET" && request.method !== "HEAD") {
      response.writeHead(405, { allow: "GET, HEAD" });
      response.end("method not allowed");
      return;
    }

    try {
      const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
      let base = ROOT;
      let relativePath = pathname === "/" ? "/resources/player.html" : pathname;

      if (pathname.startsWith("/scene/")) {
        base = allowedSceneDir;
        relativePath = pathname.slice("/scene/".length);
      } else if (pathname.startsWith("/assets/")) {
        base = PROJECT_ROOT;
      } else if (pathname.startsWith("/node_modules/three/build/")) {
        base = THREE_DIR;
        relativePath = pathname.slice("/node_modules/three/build/".length);
      }

      const file = resolveInside(base, relativePath);
      const body = await readFile(file);
      const headers = {
        "content-type": TYPES[path.extname(file).toLowerCase()] ?? "application/octet-stream",
        "content-length": body.length,
        "cache-control": "no-store",
        "x-content-type-options": "nosniff"
      };
      response.writeHead(200, headers);
      response.end(request.method === "HEAD" ? undefined : body);
    } catch {
      response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
      response.end("not found");
    }
  });

  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", () => {
      server.removeListener("error", reject);
      resolve(server);
    });
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const scenePath = path.resolve(process.argv[2] || path.join(ROOT, "examples/brush-title.json"));
  const server = await serve(path.dirname(scenePath), 5173);
  console.log(`Preview: http://127.0.0.1:${server.address().port}/?scene=/scene/${encodeURIComponent(path.basename(scenePath))}`);
}
