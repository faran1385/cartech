export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
/** The whole body as JSON, inline pictures of the mock included. */
export const MAX_BODY_LENGTH = 3_500_000;

export function isCommentImage(file: File) {
  return IMAGE_TYPES.includes(file.type) && file.size <= MAX_IMAGE_BYTES;
}
