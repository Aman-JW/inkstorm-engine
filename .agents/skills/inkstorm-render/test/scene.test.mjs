import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { validateScene } from "../src/scene.js";

async function readExample(name) {
  const file = new URL(`../examples/${name}`, import.meta.url);
  return JSON.parse(await readFile(file, "utf8"));
}

test("included examples pass scene validation", async () => {
  for (const name of ["brush-title.json", "image-reveal.json"]) {
    const example = await readExample(name);
    assert.doesNotThrow(() => validateScene(example));
  }
});

test("rejects an image layer without a source", () => {
  assert.throws(
    () => validateScene({ layers: [{ type: "image" }] }),
    /src must be a non-empty image path/
  );
});

test("rejects unsorted camera keyframes", () => {
  assert.throws(
    () => validateScene({ camera: [{ t: 2 }, { t: 1 }] }),
    /must be finite, non-negative, and sorted/
  );
});

test("rejects invalid layer geometry", () => {
  assert.throws(
    () => validateScene({ layers: [{ type: "wash", rect: [0, 0, 0, 100] }] }),
    /positive dimensions/
  );
});
