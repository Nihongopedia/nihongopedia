import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "data");
const OUT_DIR = path.join(ROOT, "public", "data");

// Shared internal key derivation material (mirrors src/lib/npd.ts)
const KEY_PARTS = [110, 112, 100, 45, 118, 49, 45, 107, 101, 121, 45, 50, 48, 50, 54, 45, 106, 112];
const PEPPER = String.fromCharCode(...KEY_PARTS);

function fnv1a32(bytes) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < bytes.length; i++) {
    hash ^= bytes[i];
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

function createKeystreamState(resourceId, salt) {
  const seedBytes = Buffer.from(`${PEPPER}:${resourceId}`, "utf8");
  let s0 = fnv1a32(seedBytes);
  let s1 = fnv1a32(Buffer.concat([salt, seedBytes]));
  for (let i = 0; i < salt.length; i++) {
    s0 = (s0 ^ ((salt[i] << ((i % 4) * 8)) >>> 0)) >>> 0;
    s1 = Math.imul(s1 ^ salt[i], 0x9e3779b1) >>> 0;
  }
  if (s0 === 0) s0 = 0x6d2b79f5;
  if (s1 === 0) s1 = 0x1b873593;
  return { s0, s1 };
}

function nextKeyByte(state) {
  let x = state.s0;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  state.s0 = x >>> 0;

  let y = state.s1;
  y = (Math.imul(y, 1664525) + 1013904223) >>> 0;
  state.s1 = y;

  return ((state.s0 ^ (state.s1 >>> 16)) & 0xff) >>> 0;
}

function packPayload(resourceId, rawObj) {
  const jsonText = JSON.stringify(rawObj);
  const gzBytes = zlib.gzipSync(Buffer.from(jsonText, "utf8"), { level: 9 });
  const checksum = fnv1a32(gzBytes);
  const salt = crypto
    .createHash("sha256")
    .update(`${PEPPER}:salt:${resourceId}`)
    .digest()
    .subarray(0, 8);

  const state = createKeystreamState(resourceId, salt);
  const cipher = Buffer.allocUnsafe(gzBytes.length);
  for (let i = 0; i < gzBytes.length; i++) {
    const k = nextKeyByte(state);
    cipher[i] = ((gzBytes[i] ^ k) + (k & 7)) & 0xff;
  }

  const header = Buffer.alloc(18);
  header.write("NPD1", 0, "ascii");
  header[4] = 1; // version
  header[5] = 1; // flags: gzip
  salt.copy(header, 6);
  header.writeUInt32BE(checksum, 14);

  return {
    packed: Buffer.concat([header, cipher]),
    rawBytes: Buffer.byteLength(jsonText, "utf8"),
  };
}

function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const jlptLevels = ["n5", "n4", "n3", "n2", "n1"];
  const listeningLevels = ["n5", "n4", "n3"];
  const audioUrls = new Set();

  let totalRaw = 0;
  let totalPacked = 0;

  for (const lv of jlptLevels) {
    const srcPath = path.join(DATA_DIR, "jlpt", `${lv}.json`);
    const raw = JSON.parse(fs.readFileSync(srcPath, "utf8"));
    const resourceId = `jlpt-${lv}`;
    const { packed, rawBytes } = packPayload(resourceId, raw);
    fs.writeFileSync(path.join(OUT_DIR, `${resourceId}.npd`), packed);
    totalRaw += rawBytes;
    totalPacked += packed.length;
  }

  for (const lv of listeningLevels) {
    const srcPath = path.join(DATA_DIR, "sentences", `${lv}.json`);
    const raw = JSON.parse(fs.readFileSync(srcPath, "utf8"));
    for (const q of raw) {
      if (q.questionAudioUrl) audioUrls.add(q.questionAudioUrl);
      for (const t of q.dialogue ?? []) {
        if (t.audioUrl) audioUrls.add(t.audioUrl);
      }
    }
    const resourceId = `chokai-${lv}`;
    const { packed, rawBytes } = packPayload(resourceId, raw);
    fs.writeFileSync(path.join(OUT_DIR, `${resourceId}.npd`), packed);
    totalRaw += rawBytes;
    totalPacked += packed.length;
  }

  // Write minimal media-only index for Service Worker offline audio precaching (zero text/answers)
  fs.writeFileSync(
    path.join(OUT_DIR, "media-index.json"),
    JSON.stringify(Array.from(audioUrls)),
    "utf8",
  );

  const savedPct = Math.round((1 - totalPacked / totalRaw) * 100);
  console.log(
    `[pack-data] Packed ${jlptLevels.length + listeningLevels.length} datasets into public/data/*.npd (${Math.round(totalRaw / 1024)}KB -> ${Math.round(totalPacked / 1024)}KB, -${savedPct}%) + ${audioUrls.size} audio entries indexed.`,
  );
}

main();
