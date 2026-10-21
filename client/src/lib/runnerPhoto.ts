// Turn an uploaded or camera photo into a small square JPEG data URL for the animator.
// Everything stays on the device (localStorage); nothing is uploaded.

export const MAX_PHOTO_FILE_BYTES = 12 * 1024 * 1024;
export const AVATAR_PX = 256;

/** Largest centered square inside w x h. */
export function squareCrop(w: number, h: number): { sx: number; sy: number; side: number } {
  const side = Math.max(1, Math.min(w, h));
  return { sx: Math.floor((w - side) / 2), sy: Math.floor((h - side) / 2), side };
}

export function validatePhotoFile(file: { type: string; size: number }): string | null {
  if (!file.type.startsWith("image/")) return "Choose an image file (JPG, PNG, HEIC or WebP).";
  if (file.size > MAX_PHOTO_FILE_BYTES) return "That photo is over 12 MB. Pick a smaller one.";
  return null;
}

export async function fileToAvatarDataUrl(file: File, size = AVATAR_PX): Promise<string> {
  const problem = validatePhotoFile(file);
  if (problem) throw new Error(problem);
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("That image could not be read. Try a JPG or PNG."));
      el.src = url;
    });
    const { sx, sy, side } = squareCrop(img.naturalWidth, img.naturalHeight);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("This browser cannot process images.");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
    return canvas.toDataURL("image/jpeg", 0.86);
  } finally {
    URL.revokeObjectURL(url);
  }
}
