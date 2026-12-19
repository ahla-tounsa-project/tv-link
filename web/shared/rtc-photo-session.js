// WebRTC photo transport for TV LINK.
// Firebase carries only bounded SDP/ICE signaling metadata. Photo bytes stay on
// the peer-to-peer data channel and are never written to Realtime Database.
import { ref, child, set, onValue } from "./firebase-client.js";
import {
  PHOTO_CHUNK_BYTES,
  assemblePhotoChunks,
  splitPhotoBytes,
  validatePhotoMetadata
} from "./photo-transfer.js";

const ICE_SERVERS = [{ urls: "stun:stun.l.google.com:19302" }];
const MAX_ICE_CANDIDATES = 64;
const MAX_BUFFERED_BYTES = 256 * 1024;

function createPeer() {
  return new RTCPeerConnection({ iceServers: ICE_SERVERS });
}

function signalingRefs(database, sessionId, uid, remoteUid) {
  return {
    offer: ref(database, `rtcSessions/${sessionId}/offer`),
    answer: ref(database, `rtcSessions/${sessionId}/answer`),
    localIce: ref(database, `rtcSessions/${sessionId}/ice/${uid}`),
    remoteIce: ref(database, `rtcSessions/${sessionId}/ice/${remoteUid}`)
  };
}

async function addRemoteCandidate(peer, candidate, pending) {
  if (!candidate || typeof candidate.candidate !== "string") return;
  const ice = new RTCIceCandidate(candidate);
  if (peer.remoteDescription) await peer.addIceCandidate(ice);
  else pending.push(ice);
}

function listenForRemoteIce(peer, remoteIceRef, pending, seen, reportError) {
  return onValue(remoteIceRef, (snapshot) => {
    const values = snapshot.val() || {};
    for (const [slot, value] of Object.entries(values)) {
      if (seen.has(slot)) continue;
      seen.add(slot);
      addRemoteCandidate(peer, value, pending).catch(reportError);
    }
  }, reportError);
}

function attachLocalIce(peer, localIceRef, reportError) {
  let nextSlot = 0;
  peer.addEventListener("icecandidate", async (event) => {
    if (!event.candidate) return;
    if (nextSlot >= MAX_ICE_CANDIDATES) {
      reportError(new Error("وصل الاتصال للحدّ الأقصى من مرشّحات الشبكة."));
      return;
    }
    const slot = String(nextSlot++);
    try {
      const candidate = event.candidate;
      await set(child(localIceRef, slot), {
        candidate: candidate.candidate,
        sdpMid: candidate.sdpMid || "",
        sdpMLineIndex: candidate.sdpMLineIndex ?? 0
      });
    } catch (error) {
      reportError(error);
    }
  });
}

function attachCleanup(peer, stops) {
  let closed = false;
  return () => {
    if (closed) return;
    closed = true;
    for (const stop of stops) {
      try { stop?.(); } catch { /* cleanup is best-effort */ }
    }
    peer.ondatachannel = null;
    peer.close();
  };
}


function canvasBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error("تعذّر تجهيز الصورة.")), type, quality);
  });
}

export async function preparePhotoFile(file) {
  if (!file || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("اختار صورة بصيغة JPG أو PNG أو WebP.");
  }
  if (file.size < 1) throw new Error("الصورة فارغة.");
  const bitmap = await createImageBitmap(file);
  try {
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    let width = Math.max(1, Math.round(bitmap.width * scale));
    let height = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement("canvas");
    const type = file.type;
    for (let attempt = 0; attempt < 8; attempt += 1) {
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext("2d", { alpha: type !== "image/jpeg" });
      if (!context) throw new Error("المتصفح ما نجّمش يجهّز الصورة.");
      context.drawImage(bitmap, 0, 0, width, height);
      const quality = [0.9, 0.82, 0.74, 0.66][Math.min(attempt, 3)];
      const blob = await canvasBlob(canvas, type, quality);
      if (blob.size <= 1_572_864) return blob;
      width = Math.max(1, Math.floor(width * 0.82));
      height = Math.max(1, Math.floor(height * 0.82));
    }
    throw new Error("حجم الصورة مازال أكبر من 1.5 ميغابايت بعد التصغير.");
  } finally {
    bitmap.close?.();
  }
}

export async function startPhonePhotoPeer({ sessionId, uid, remoteUid, database, onChannel, onState, onError }) {
  const db = database;
  const paths = signalingRefs(db, sessionId, uid, remoteUid);
  const peer = createPeer();
  const pendingCandidates = [];
  const seenCandidates = new Set();
  const stops = [];
  let remoteDescriptionReady = false;
  let channel = peer.createDataChannel("tv-link-photo", { ordered: true });
  channel.binaryType = "arraybuffer";
  channel.addEventListener("open", () => onChannel?.(channel));
  channel.addEventListener("close", () => onState?.("closed", channel));
  peer.addEventListener("connectionstatechange", () => onState?.(peer.connectionState, channel));
  attachLocalIce(peer, paths.localIce, onError);
  stops.push(listenForRemoteIce(peer, paths.remoteIce, pendingCandidates, seenCandidates, onError));

  const stopAnswer = onValue(paths.answer, async (snapshot) => {
    const answer = snapshot.val();
    if (!answer || answer.type !== "answer" || remoteDescriptionReady) return;
    try {
      await peer.setRemoteDescription({ type: "answer", sdp: answer.sdp });
      remoteDescriptionReady = true;
      for (const candidate of pendingCandidates.splice(0)) await peer.addIceCandidate(candidate);
    } catch (error) { onError?.(error); }
  }, onError);
  stops.push(stopAnswer);

  try {
    const offer = await peer.createOffer();
    await peer.setLocalDescription(offer);
    await set(paths.offer, { type: "offer", sdp: peer.localDescription.sdp });
  } catch (error) {
    for (const stop of stops) stop();
    peer.close();
    throw error;
  }

  const close = attachCleanup(peer, stops);
  return {
    channel,
    close,
    async sendPhoto(blob, onProgress = () => {}) {
      if (channel.readyState !== "open") throw new Error("الاتصال بالتلفزة موش جاهز.");
      const meta = validatePhotoMetadata({ type: blob.type, size: blob.size });
      if (!meta.ok) throw new Error("نوع الصورة أو حجمها غير مقبول.");
      const bytes = new Uint8Array(await blob.arrayBuffer());
      const chunks = splitPhotoBytes(bytes);
      channel.send(JSON.stringify({ kind: "photo-start", type: blob.type, size: bytes.byteLength, total: chunks.length }));
      let sent = 0;
      for (const chunk of chunks) {
        const waitStarted = Date.now();
        while (channel.bufferedAmount > MAX_BUFFERED_BYTES) {
          if (channel.readyState !== "open") throw new Error("انقطع الاتصال أثناء إرسال الصورة.");
          if (Date.now() - waitStarted > 30000) throw new Error("إرسال الصورة توقّف بسبب بطء الاتصال.");
          await new Promise((resolve) => window.setTimeout(resolve, 30));
        }
        channel.send(chunk.bytes);
        sent += chunk.bytes.byteLength;
        onProgress(Math.round((sent / bytes.byteLength) * 100));
      }
      channel.send(JSON.stringify({ kind: "photo-end" }));
    }
  };
}

export async function startTvPhotoPeer({ sessionId, uid, remoteUid, database, onPhoto, onState, onError }) {
  const paths = signalingRefs(database, sessionId, uid, remoteUid);
  const peer = createPeer();
  const pendingCandidates = [];
  const seenCandidates = new Set();
  const stops = [];
  let remoteDescriptionReady = false;
  let receiveMeta = null;
  let receiveChunks = [];
  peer.addEventListener("connectionstatechange", () => onState?.(peer.connectionState));
  peer.addEventListener("datachannel", (event) => {
    const channel = event.channel;
    channel.binaryType = "arraybuffer";
    channel.addEventListener("message", async (message) => {
      try {
        if (typeof message.data === "string") {
          const data = JSON.parse(message.data);
          if (data.kind === "photo-start") {
            const valid = validatePhotoMetadata({ type: data.type, size: data.size });
            if (!valid.ok || !Number.isSafeInteger(data.total) || data.total !== Math.ceil(data.size / PHOTO_CHUNK_BYTES)) {
              throw new Error("بيانات الصورة غير صالحة.");
            }
            receiveMeta = data;
            receiveChunks = [];
          } else if (data.kind === "photo-end" && receiveMeta) {
            const bytes = assemblePhotoChunks(receiveChunks, receiveMeta.size);
            onPhoto?.(new Blob([bytes], { type: receiveMeta.type }));
            receiveMeta = null;
            receiveChunks = [];
          }
          return;
        }
        if (!receiveMeta || !(message.data instanceof ArrayBuffer)) return;
        const bytes = new Uint8Array(message.data);
        if (receiveChunks.length >= receiveMeta.total) throw new Error("عدد أجزاء الصورة تجاوز الحدّ.");
        receiveChunks.push({ index: receiveChunks.length, total: receiveMeta.total, bytes });
      } catch (error) {
        receiveMeta = null;
        receiveChunks = [];
        onError?.(error);
      }
    });
    channel.addEventListener("open", () => onState?.("connected"));
    channel.addEventListener("close", () => onState?.("closed"));
  });
  attachLocalIce(peer, paths.localIce, onError);
  stops.push(listenForRemoteIce(peer, paths.remoteIce, pendingCandidates, seenCandidates, onError));

  const stopOffer = onValue(paths.offer, async (snapshot) => {
    const offer = snapshot.val();
    if (!offer || offer.type !== "offer" || remoteDescriptionReady) return;
    try {
      await peer.setRemoteDescription({ type: "offer", sdp: offer.sdp });
      remoteDescriptionReady = true;
      for (const candidate of pendingCandidates.splice(0)) await peer.addIceCandidate(candidate);
      const answer = await peer.createAnswer();
      await peer.setLocalDescription(answer);
      await set(paths.answer, { type: "answer", sdp: peer.localDescription.sdp });
    } catch (error) { onError?.(error); }
  }, onError);
  stops.push(stopOffer);

  const close = attachCleanup(peer, stops);
  return { close };
}
