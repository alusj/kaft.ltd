/** Turns a chosen photo into a small JPEG stored with the record. */
export async function jpeg(file: File, { max = 1600, square = false, quality = 0.8 } = {}) {
  if (file.size > 15000000) throw Error("Choose a photo under 15 MB.");
  const image = await createImageBitmap(file);
  const side = Math.min(image.width, image.height);
  const sw = square ? side : image.width;
  const sh = square ? side : image.height;
  const scale = Math.min(1, max / Math.max(sw, sh));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(sw * scale);
  canvas.height = Math.round(sh * scale);
  canvas
    .getContext("2d")!
    .drawImage(image, (image.width - sw) / 2, (image.height - sh) / 2, sw, sh, 0, 0, canvas.width, canvas.height);
  image.close();
  return canvas.toDataURL("image/jpeg", quality);
}
