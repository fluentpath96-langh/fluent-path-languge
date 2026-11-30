#!/usr/bin/env node
/**
 * check-images.mjs
 * Scans every lesson JSON in content/<level>/lesson-XX.json and verifies that
 * each referenced image exists in public/images/lessons/<level>/<lesson-id>/.
 *
 * Usage (from the project root):
 *   node scripts/check-images.mjs              -> report missing images
 *   node scripts/check-images.mjs --prompts    -> also print the AI prompt for each missing image
 *                                                 (reads images-manifest.json in the project root)
 * Exit code: 0 = all images present, 1 = something is missing or broken.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const CONTENT_DIR = path.join(ROOT, "content");
const IMAGES_DIR = path.join(ROOT, "public", "images", "lessons");
const MANIFEST = path.join(ROOT, "images-manifest.json");
const showPrompts = process.argv.includes("--prompts");
const ALT_EXT = [".webp", ".png", ".jpg", ".jpeg"];

function listDirs(dir) {
  try {
    return fs.readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  } catch {
    return [];
  }
}

function listLessonFiles(levelDir) {
  try {
    return fs.readdirSync(levelDir).filter((f) => /^lesson-.*\.json$/i.test(f)).sort();
  } catch {
    return [];
  }
}

function collectImages(lesson) {
  const names = new Set();
  if (typeof lesson.image === "string" && lesson.image.trim()) names.add(lesson.image.trim());
  if (Array.isArray(lesson.vocabulary)) {
    for (const v of lesson.vocabulary) {
      if (v && typeof v.image === "string" && v.image.trim()) names.add(v.image.trim());
    }
  }
  return [...names];
}

let manifest = new Map();
if (showPrompts && fs.existsSync(MANIFEST)) {
  try {
    const m = JSON.parse(fs.readFileSync(MANIFEST, "utf8"));
    for (const e of m.images || []) manifest.set(`${e.lesson}/${e.file}`, { prompt: e.prompt, style: m.style });
  } catch (err) {
    console.error(`Could not read images-manifest.json: ${err.message}`);
  }
}

const levels = listDirs(CONTENT_DIR).sort();
if (levels.length === 0) {
  console.error(`No level folders found in ${CONTENT_DIR}. Run this script from the project root.`);
  process.exit(1);
}

let lessonCount = 0;
let referenced = 0;
let present = 0;
const missing = [];
const wrongExt = [];
const broken = [];

for (const level of levels) {
  const levelDir = path.join(CONTENT_DIR, level);
  for (const file of listLessonFiles(levelDir)) {
    lessonCount++;
    const full = path.join(levelDir, file);
    let lesson;
    try {
      lesson = JSON.parse(fs.readFileSync(full, "utf8"));
    } catch (err) {
      broken.push(`${level}/${file}: invalid JSON (${err.message})`);
      continue;
    }
    if (!lesson.id) {
      broken.push(`${level}/${file}: missing "id"`);
      continue;
    }
    const folder = path.join(IMAGES_DIR, level, lesson.id);
    for (const img of collectImages(lesson)) {
      referenced++;
      const exact = path.join(folder, img);
      if (fs.existsSync(exact)) {
        present++;
        continue;
      }
      const base = img.replace(/\.[^.]+$/, "");
      const alt = ALT_EXT.map((e) => base + e).find((n) => fs.existsSync(path.join(folder, n)));
      if (alt) {
        wrongExt.push({ lesson: lesson.id, expected: img, found: alt });
      } else {
        missing.push({ lesson: lesson.id, file: img, folder: path.relative(ROOT, folder) });
      }
    }
  }
}

console.log(`Lessons scanned: ${lessonCount}`);
console.log(`Images referenced: ${referenced} | present: ${present} | wrong extension: ${wrongExt.length} | missing: ${missing.length}`);

if (broken.length) {
  console.log("\nBROKEN LESSON FILES:");
  for (const b of broken) console.log(`  - ${b}`);
}
if (wrongExt.length) {
  console.log("\nFILE EXISTS WITH A DIFFERENT EXTENSION (rename or convert to the expected name):");
  for (const w of wrongExt) console.log(`  - ${w.lesson}: expected ${w.expected}, found ${w.found}`);
}
if (missing.length) {
  console.log("\nMISSING IMAGES:");
  let currentLesson = "";
  for (const m of missing) {
    if (m.lesson !== currentLesson) {
      currentLesson = m.lesson;
      console.log(`\n  ${m.lesson}  ->  ${m.folder}/`);
    }
    console.log(`    - ${m.file}`);
    if (showPrompts) {
      const hit = manifest.get(`${m.lesson}/${m.file}`);
      if (hit) console.log(`        prompt: ${hit.prompt}. ${hit.style}`);
      else console.log("        prompt: (not in images-manifest.json, add one)");
    }
  }
}

if (!missing.length && !wrongExt.length && !broken.length) {
  console.log("\nAll referenced images are present.");
  process.exit(0);
}
process.exit(1);
