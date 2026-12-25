#!/usr/bin/env node
// Find free assets, download only the files a game needs, and keep the credits.
//
//   node tools/assets.mjs find rock ground            search Poly Haven and ambientCG
//   node tools/assets.mjs get polyhaven rocky_terrain_02
//   node tools/assets.mjs get ambientcg Grass005 --size 2k
//   node tools/assets.mjs credit static/assets/jump.ogg --from https://freesound.org/… --by "Name" --license CC0
//   node tools/assets.mjs check                       sizes, credits and licenses, before publishing
//
// Both libraries are CC0: free for any use, no credit needed. The credits file
// is still kept, so anyone can see where each file came from.
import { appendFile, mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { inflateRawSync } from "node:zlib";

const ASSETS = "static/assets";
const CREDITS = path.join(ASSETS, "CREDITS.md");
// Poly Haven asks every program to say which one it is.
const headers = { "user-agent": "spacefast-game-starter/1.0 (+https://github.com/spacefast/examples)" };
const LIMIT = 40 * 1024 * 1024;
const MB = 1024 * 1024;
const allowed = ["CC0", "CC-BY 3.0", "CC-BY 4.0", "OGA-BY 3.0", "MIT", "OFL", "QAL", "Own work"];

const [command, ...rest] = process.argv.slice(2);
const options = {};
const words = [];
for (let n = 0; n < rest.length; n += 1) {
  if (rest[n].startsWith("--")) options[rest[n].slice(2)] = rest[(n += 1)];
  else words.push(rest[n]);
}

function stop(message) {
  console.error(message);
  process.exit(1);
}

async function request(url) {
  const answer = await fetch(url, { headers, signal: AbortSignal.timeout(60_000) });
  if (!answer.ok) stop(`${new URL(url).host} answered ${answer.status} for ${url}`);
  return answer;
}
const json = async (url) => (await request(url)).json();
async function bytes(url, hosts) {
  if (!hosts.includes(new URL(url).host)) stop(`Unexpected download address ${url}`);
  const answer = await request(url);
  const body = Buffer.from(await answer.arrayBuffer());
  if (body.length > LIMIT) stop(`${url} is ${(body.length / MB).toFixed(0)} MB. Choose a smaller --size.`);
  return body;
}

const safe = (name) => name.replace(/[^\w.-]/g, "_");

async function keep(name, body) {
  const file = path.join(ASSETS, name);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, body);
  console.log(`${file}  ${(body.length / 1024).toFixed(0)} KB`);
  return file;
}

async function credit(file, from, by, license) {
  await mkdir(ASSETS, { recursive: true });
  const text = await readFile(CREDITS, "utf8").catch(() => "");
  if (!text) await writeFile(CREDITS, "# Credits\n\n| File | From | By | License |\n| --- | --- | --- | --- |\n");
  const name = path.relative(ASSETS, file).split(path.sep).join("/");
  if (text.includes(`| ${name} |`)) return;
  const cell = (value) => String(value).replace(/[|\n]/g, " ");
  await appendFile(CREDITS, `| ${name} | ${cell(from)} | ${cell(by)} | ${cell(license)} |\n`);
}

/** Files of a .zip, by name. Enough for the plain archives ambientCG makes. */
function unzip(zip) {
  const files = new Map();
  let end = zip.length - 22;
  while (end >= 0 && zip.readUInt32LE(end) !== 0x06054b50) end -= 1;
  if (end < 0) stop("The download is not a .zip file.");
  let at = zip.readUInt32LE(end + 16);
  for (let n = zip.readUInt16LE(end + 10); n > 0; n -= 1) {
    const method = zip.readUInt16LE(at + 10);
    const size = zip.readUInt32LE(at + 20);
    const nameSize = zip.readUInt16LE(at + 28);
    const start = zip.readUInt32LE(at + 42);
    const name = zip.toString("utf8", at + 46, at + 46 + nameSize);
    const data = start + 30 + zip.readUInt16LE(start + 26) + zip.readUInt16LE(start + 28);
    files.set(name, () => {
      const packed = zip.subarray(data, data + size);
      return method === 0 ? packed : inflateRawSync(packed, { maxOutputLength: LIMIT });
    });
    at += 46 + nameSize + zip.readUInt16LE(at + 30) + zip.readUInt16LE(at + 32);
  }
  return files;
}

async function find() {
  if (!words.length) stop("Say what you need: node tools/assets.mjs find wet stone floor");
  const wanted = words.map((word) => word.toLowerCase());
  const haven = await json("https://api.polyhaven.com/assets");
  const kinds = ["sky", "surface", "model"];
  const scored = Object.entries(haven)
    .map(([id, item]) => {
      const text = [id, item.name, ...(item.tags ?? []), ...(item.categories ?? [])].join(" ").toLowerCase();
      return { id, kind: kinds[item.type], hits: wanted.filter((word) => text.includes(word)).length, used: item.download_count ?? 0 };
    })
    .filter((item) => item.hits > 0)
    .sort((a, b) => b.hits - a.hits || b.used - a.used)
    .slice(0, 14);
  console.log("Poly Haven (look: https://polyhaven.com/a/<name>)");
  for (const { id, kind } of scored) console.log(`  ${kind.padEnd(8)} get polyhaven ${id}`);
  const cg = await json(`https://ambientcg.com/api/v2/full_json?type=Material&sort=Popular&limit=10&q=${encodeURIComponent(words.join(" "))}`);
  console.log("ambientCG (look: https://ambientcg.com/a/<name>)");
  for (const { assetId } of cg.foundAssets ?? []) console.log(`  surface  get ambientcg ${assetId}`);
  console.log("Open two or three of the pages and look before you choose: names say little about a surface.");
}

async function polyhaven(id, size) {
  const info = await json(`https://api.polyhaven.com/info/${encodeURIComponent(id)}`);
  const files = await json(`https://api.polyhaven.com/files/${encodeURIComponent(id)}`);
  const by = Object.keys(info.authors ?? {}).join(", ") || "Poly Haven";
  const page = `https://polyhaven.com/a/${id}`;
  const hosts = ["dl.polyhaven.org"];
  const saved = [];
  const take = async (name, entry) => {
    if (entry) saved.push(await keep(`${safe(id)}/${name}`, await bytes(entry.url, hosts)));
  };
  if (files.hdri) {
    await take("sky.hdr", files.hdri[size]?.hdr);
    console.log(`\nawait photoSky(stage, "/assets/${id}/sky.hdr");`);
  } else if (info.type === 2) {
    const model = files.gltf?.[size]?.gltf;
    if (!model) stop(`No ${size} model of ${id}.`);
    await take("model.gltf", model);
    for (const [name, entry] of Object.entries(model.include ?? {})) {
      if (name.split("/").some((part) => part === ".." || part === "")) stop(`Unexpected file name ${name}`);
      await take(name, entry);
    }
    console.log(`\nPack it into one small file, then delete the folder's other files:\nnpx @gltf-transform/cli optimize ${ASSETS}/${id}/model.gltf ${ASSETS}/${id}.glb --compress meshopt --texture-compress webp --texture-size 1024`);
  } else {
    await take("color.jpg", files.Diffuse?.[size]?.jpg);
    await take("normal.jpg", files.nor_gl?.[size]?.jpg);
    await take("arm.jpg", files.arm?.[size]?.jpg);
    console.log(`\nawait loadSurface({ color: "/assets/${id}/color.jpg", normal: "/assets/${id}/normal.jpg", arm: "/assets/${id}/arm.jpg", repeat: 4 });`);
  }
  if (!saved.length) stop(`${id} has nothing at ${size}. Try --size 2k.`);
  for (const file of saved) await credit(file, page, by, "CC0");
}

async function ambientcg(id, size) {
  if (!/^\w+$/.test(id)) stop(`Unexpected name ${id}`);
  const zip = unzip(await bytes(`https://ambientcg.com/get?file=${id}_${size.toUpperCase()}-JPG.zip`, ["ambientcg.com"]));
  const saved = {};
  for (const [name, read] of zip) {
    const kind = { Color: "color", NormalGL: "normal", Roughness: "roughness", AmbientOcclusion: "ao" }[name.match(/_([A-Za-z]+)\.jpg$/)?.[1]];
    if (!kind) continue;
    saved[kind] = await keep(`${id}/${kind}.jpg`, read());
    await credit(saved[kind], `https://ambientcg.com/a/${id}`, "ambientCG", "CC0");
  }
  const uses = Object.keys(saved).map((kind) => `${kind}: "/assets/${id}/${kind}.jpg"`);
  console.log(`\nawait loadSurface({ ${uses.join(", ")}, repeat: 4 });`);
}

async function check() {
  const entries = await readdir(ASSETS, { recursive: true, withFileTypes: true }).catch(() => []);
  const credits = await readFile(CREDITS, "utf8").catch(() => "");
  const problems = [];
  let total = 0;
  for (const entry of entries) {
    if (!entry.isFile() || entry.name.startsWith(".") || entry.name === "CREDITS.md") continue;
    const file = path.join(entry.parentPath, entry.name);
    const name = path.relative(ASSETS, file).split(path.sep).join("/");
    const { size } = await stat(file);
    total += size;
    const row = credits.split("\n").find((line) => line.includes(`| ${name} |`));
    if (!row) problems.push(`${name}: no row in CREDITS.md. Where is it from, and may this game use it?`);
    else if (!allowed.some((license) => row.trim().endsWith(`| ${license} |`))) problems.push(`${name}: its license is not one of ${allowed.join(", ")}`);
    if (size > 4 * MB) problems.push(`${name}: ${(size / MB).toFixed(1)} MB. Players wait for it. Aim under 4 MB a file.`);
    if (/\.(png|tga|tiff?|wav|fbx|obj|blend|exr)$/i.test(name) && size > MB) problems.push(`${name}: convert it (WebP or JPG, .glb, MP3 or OGG).`);
  }
  if (total > 25 * MB) problems.push(`${(total / MB).toFixed(0)} MB in all. Under 25 MB opens fast on a phone.`);
  console.log(`${(total / MB).toFixed(1)} MB of assets`);
  for (const problem of problems) console.log(`- ${problem}`);
  if (problems.length) process.exitCode = 1;
  else console.log("Every file is credited and a good size.");
}

if (command === "find") await find();
else if (command === "get") {
  const [library, id] = words;
  const size = (options.size ?? "1k").toLowerCase();
  if (!/^[124]k$/.test(size)) stop("--size is 1k, 2k or 4k. 1k is right for most surfaces.");
  if (library === "polyhaven" && id) await polyhaven(id, size);
  else if (library === "ambientcg" && id) await ambientcg(id, size);
  else stop("node tools/assets.mjs get polyhaven <name>, or get ambientcg <name>");
} else if (command === "credit") {
  const [file] = words;
  if (!file || !options.from || !options.by || !options.license) stop('credit <file> --from <page> --by "<author>" --license <license>');
  if (!allowed.includes(options.license)) stop(`Use only ${allowed.join(", ")}. Non-commercial, share-alike and unknown licenses do not fit most games.`);
  await stat(file).catch(() => stop(`No file at ${file}`));
  await credit(file, options.from, options.by, options.license);
  console.log(`Credited ${file}`);
} else if (command === "check") await check();
else stop("Commands: find, get, credit, check. See the top of tools/assets.mjs.");
