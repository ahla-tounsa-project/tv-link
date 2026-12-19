// Bounded binary framing for TV LINK photo transfers.
// This module contains no Firebase or network access; callers transport frames
// over an already-authorized WebRTC data channel.
export const PHOTO_MAX_BYTES = 1_572_864; // 1.5 MiB
export const PHOTO_CHUNK_BYTES = 16_384;
export const PHOTO_MIME_TYPES = Object.freeze(["image/jpeg", "image/png", "image/webp"]);

export function validatePhotoMetadata({ type, size } = {}) {
  if (!PHOTO_MIME_TYPES.includes(type)) {
    return { ok: false, reason: "unsupported-type" };
  }
  if (!Number.isSafeInteger(size) || size < 1 || size > PHOTO_MAX_BYTES) {
    return { ok: false, reason: "invalid-size" };
  }
  return { ok: true };
}

export function splitPhotoBytes(input, chunkSize = PHOTO_CHUNK_BYTES) {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  if (bytes.byteLength < 1 || bytes.byteLength > PHOTO_MAX_BYTES) {
    throw new RangeError("Photo size is outside the allowed limit.");
  }
  if (!Number.isSafeInteger(chunkSize) || chunkSize < 1 || chunkSize > PHOTO_CHUNK_BYTES) {
    throw new RangeError("Invalid photo chunk size.");
  }
  const total = Math.ceil(bytes.byteLength / chunkSize);
  return Array.from({ length: total }, (_, index) => ({
    index,
    total,
    bytes: bytes.slice(index * chunkSize, Math.min(bytes.byteLength, (index + 1) * chunkSize))
  }));
}

export function assemblePhotoChunks(chunks, expectedSize, chunkSize = PHOTO_CHUNK_BYTES) {
  if (!Number.isSafeInteger(expectedSize) || expectedSize < 1 || expectedSize > PHOTO_MAX_BYTES) {
    throw new RangeError("Photo size is outside the allowed limit.");
  }
  if (!Array.isArray(chunks) || chunks.length !== Math.ceil(expectedSize / chunkSize)) {
    throw new Error("Photo transfer is incomplete.");
  }
  const output = new Uint8Array(expectedSize);
  let offset = 0;
  for (let index = 0; index < chunks.length; index += 1) {
    const chunk = chunks[index];
    const expectedLength = Math.min(chunkSize, expectedSize - offset);
    if (!chunk || chunk.index !== index || chunk.total !== chunks.length ||
        !(chunk.bytes instanceof Uint8Array) || chunk.bytes.byteLength !== expectedLength) {
      throw new Error("Photo transfer contains an invalid or out-of-order chunk.");
    }
    output.set(chunk.bytes, offset);
    offset += chunk.bytes.byteLength;
  }
  if (offset !== expectedSize) throw new Error("Photo transfer size mismatch.");
  return output;
}
