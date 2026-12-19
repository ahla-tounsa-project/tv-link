// Small, bounded photo-presentation payloads shared by the phone and TV clients.
export const MAX_PRESENTATION_SLIDES = 4;
export const MAX_PRESENTATION_PAYLOAD_CHARS = 770_000;
export const MAX_SLIDE_BYTES = 140 * 1024;

export function parsePresentationPayload(payload) {
  if (typeof payload !== "string" || payload.length > MAX_PRESENTATION_PAYLOAD_CHARS) {
    throw new TypeError("Invalid presentation payload size.");
  }
  const parsed = JSON.parse(payload);
  if (!parsed || !Array.isArray(parsed.slides) || parsed.slides.length < 1 || parsed.slides.length > MAX_PRESENTATION_SLIDES) {
    throw new TypeError("A presentation must contain between one and four slides.");
  }
  for (const slide of parsed.slides) {
    if (!slide || typeof slide.name !== "string" || slide.name.length > 100
      || typeof slide.dataUrl !== "string"
      || slide.dataUrl.length > 192_000
      || !/^data:image\\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(slide.dataUrl)) {
      throw new TypeError("A presentation slide is invalid.");
    }
  }
  return parsed.slides;
}

export function createPresentationPayload(slides) {
  const payload = JSON.stringify({ slides });
  parsePresentationPayload(payload);
  return payload;
}
