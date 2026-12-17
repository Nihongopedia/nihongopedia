import { assertRuntimeIntegrity } from "./security";

// Shared internal key derivation material (mirrors scripts/pack-data.mjs)
const KEY_PARTS = [110, 112, 100, 45, 118, 49, 45, 107, 101, 121, 45, 50, 48, 50, 54, 45, 106, 112];
const PEPPER = String.fromCharCode(...KEY_PARTS);
const TEXT_ENCODER = new TextEncoder();

function fnv1a32(bytes: Uint8Array): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < bytes.length; i++) {
    hash ^= bytes[i];
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

function createKeystreamState(resourceId: string, salt: Uint8Array) {
  const seedBytes = TEXT_ENCODER.encode(`${PEPPER}:${resourceId}`);
  const combined = new Uint8Array(salt.length + seedBytes.length);
  combined.set(salt, 0);
  combined.set(seedBytes, salt.length);

  let s0 = fnv1a32(seedBytes);
  let s1 = fnv1a32(combined);
  for (let i = 0; i < salt.length; i++) {
    s0 = (s0 ^ ((salt[i] << ((i % 4) * 8)) >>> 0)) >>> 0;
    s1 = Math.imul(s1 ^ salt[i], 0x9e3779b1) >>> 0;
  }
  if (s0 === 0) s0 = 0x6d2b79f5;
  if (s1 === 0) s1 = 0x1b873593;
  return { s0, s1 };
}

function nextKeyByte(state: { s0: number; s1: number }): number {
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

async function gunzipToString(gzBytes: Uint8Array<ArrayBuffer>): Promise<string> {
  if (typeof DecompressionStream === "undefined") {
    throw new Error("Peramban tidak mendukung DecompressionStream untuk membaca data lokal.");
  }
  const stream = new Blob([gzBytes]).stream().pipeThrough(new DecompressionStream("gzip"));
  return new Response(stream).text();
}

export async function decodePackedPayload<T>(
  resourceId: string,
  buffer: ArrayBuffer,
): Promise<T> {
  assertRuntimeIntegrity();

  const bytes = new Uint8Array(buffer);
  if (
    bytes.length < 18 ||
    bytes[0] !== 0x4e || // N
    bytes[1] !== 0x50 || // P
    bytes[2] !== 0x44 || // D
    bytes[3] !== 0x31 || // 1
    bytes[4] !== 1
  ) {
    throw new Error(`Format paket data ${resourceId} tidak valid.`);
  }

  const salt = bytes.subarray(6, 14);
  const view = new DataView(buffer, 14, 4);
  const expectedChecksum = view.getUint32(0, false);

  const cipher = bytes.subarray(18);
  const gzBytes = new Uint8Array(new ArrayBuffer(cipher.length));
  const state = createKeystreamState(resourceId, salt);

  for (let i = 0; i < cipher.length; i++) {
    const k = nextKeyByte(state);
    gzBytes[i] = (((cipher[i] - (k & 7)) & 0xff) ^ k) & 0xff;
  }

  const actualChecksum = fnv1a32(gzBytes);
  if (actualChecksum !== expectedChecksum) {
    throw new Error(`Integritas data ${resourceId} tidak cocok.`);
  }

  const jsonText = await gunzipToString(gzBytes);
  return JSON.parse(jsonText) as T;
}

export async function loadPackedData<T>(resourceId: string, url: string): Promise<T> {
  assertRuntimeIntegrity();
  const res = await fetch(url, { credentials: "same-origin" });
  if (!res.ok) {
    throw new Error(`Gagal memuat paket data ${resourceId} (${res.status})`);
  }
  const buffer = await res.arrayBuffer();
  return decodePackedPayload<T>(resourceId, buffer);
}
