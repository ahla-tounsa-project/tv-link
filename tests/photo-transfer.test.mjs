import test from "node:test";
import assert from "node:assert/strict";
import {
  PHOTO_MAX_BYTES, PHOTO_CHUNK_BYTES, validatePhotoMetadata,
  splitPhotoBytes, assemblePhotoChunks
} from "../web/shared/photo-transfer.js";

test("accepts only supported image types and bounded non-empty sizes", () => {
  assert.deepEqual(validatePhotoMetadata({ type: "image/jpeg", size: 100 }), { ok: true });
  assert.equal(validatePhotoMetadata({ type: "image/gif", size: 100 }).reason, "unsupported-type");
  assert.equal(validatePhotoMetadata({ type: "image/png", size: PHOTO_MAX_BYTES + 1 }).reason, "invalid-size");
  assert.equal(validatePhotoMetadata({ type: "image/webp", size: 0 }).reason, "invalid-size");
});

test("splits and reconstructs a photo exactly across chunk boundaries", () => {
  const source = Uint8Array.from({ length: PHOTO_CHUNK_BYTES * 2 + 17 }, (_, i) => i % 251);
  const chunks = splitPhotoBytes(source);
  assert.equal(chunks.length, 3);
  assert.equal(chunks[0].bytes.byteLength, PHOTO_CHUNK_BYTES);
  assert.equal(chunks[2].bytes.byteLength, 17);
  assert.deepEqual(assemblePhotoChunks(chunks, source.byteLength), source);
});

test("rejects photos larger than the transport cap", () => {
  assert.throws(() => splitPhotoBytes(new Uint8Array(PHOTO_MAX_BYTES + 1)), /outside the allowed limit/);
  assert.throws(() => assemblePhotoChunks([], PHOTO_MAX_BYTES + 1), /outside the allowed limit/);
});

test("rejects missing, reordered, duplicated, malformed, and wrong-sized chunks", () => {
  const source = new Uint8Array(PHOTO_CHUNK_BYTES + 2);
  const chunks = splitPhotoBytes(source);
  assert.throws(() => assemblePhotoChunks(chunks.slice(0, 1), source.byteLength), /incomplete/);
  assert.throws(() => assemblePhotoChunks([chunks[1], chunks[0]], source.byteLength), /invalid or out-of-order/);
  assert.throws(() => assemblePhotoChunks([chunks[0], chunks[0]], source.byteLength), /invalid or out-of-order/);
  assert.throws(() => assemblePhotoChunks([{ ...chunks[0], bytes: new Uint8Array(1) }, chunks[1]], source.byteLength), /invalid or out-of-order/);
});
