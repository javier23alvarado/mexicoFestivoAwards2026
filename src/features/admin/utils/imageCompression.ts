import { ACCEPTED_IMAGE_MIME_TYPES, MAX_IMAGE_SIZE_BYTES } from '../schemas/admin.schemas';

interface CompressionOptions {
  maxDimension?: number;
  quality?: number;
}

/**
 * Compresses and resizes an image client-side using HTMLCanvasElement before uploading
 * to Firebase Storage, preserving an allowed MIME type (`image/webp` or `image/jpeg`).
 */
export async function compressNomineeImage(
  file: File,
  options: CompressionOptions = {}
): Promise<File> {
  const { maxDimension = 900, quality = 0.84 } = options;

  if (!(ACCEPTED_IMAGE_MIME_TYPES as readonly string[]).includes(file.type)) {
    throw new Error('Formato de imagen inválido. Solo JPG, PNG o WebP.');
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    throw new Error('La imagen excede el tamaño máximo de 2 MB.');
  }

  const bitmap = await loadImageElement(file);
  const { width, height } = calculateDimensions(bitmap.width, bitmap.height, maxDimension);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return file;
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0, width, height);

  const outputMime: 'image/webp' | 'image/jpeg' =
    file.type === 'image/png' || file.type === 'image/webp' ? 'image/webp' : 'image/jpeg';

  const blob = await canvasToBlob(canvas, outputMime, quality);
  if (!blob || blob.size >= file.size) {
    return file;
  }

  const ext = outputMime === 'image/webp' ? 'webp' : 'jpg';
  const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9_-]/g, '_');

  return new File([blob], `${baseName}.${ext}`, {
    type: outputMime,
    lastModified: Date.now(),
  });
}

/**
 * Produces a compact (~15-35 KB) WebP/JPEG data URL fallback when Firebase Storage
 * is unavailable or not yet provisioned on the Firebase project.
 */
export async function compressImageToDataUrl(file: File): Promise<string> {
  const bitmap = await loadImageElement(file);
  const { width, height } = calculateDimensions(bitmap.width, bitmap.height, 360);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('No se pudo procesar la fotografía en el navegador.');
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0, width, height);

  const webpDataUrl = canvas.toDataURL('image/webp', 0.78);
  if (webpDataUrl.startsWith('data:image/webp') && webpDataUrl.length <= 320_000) {
    return webpDataUrl;
  }

  const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.76);
  if (jpegDataUrl.length > 320_000) {
    throw new Error('La imagen es demasiado grande. Selecciona una foto más ligera.');
  }
  return jpegDataUrl;
}

function calculateDimensions(
  originalWidth: number,
  originalHeight: number,
  maxDimension: number
): { width: number; height: number } {
  if (originalWidth <= maxDimension && originalHeight <= maxDimension) {
    return { width: originalWidth, height: originalHeight };
  }

  const ratio = Math.min(maxDimension / originalWidth, maxDimension / originalHeight);
  return {
    width: Math.max(1, Math.round(originalWidth * ratio)),
    height: Math.max(1, Math.round(originalHeight * ratio)),
  };
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('No se pudo procesar la imagen seleccionada.'));
    };
    img.src = url;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((result) => {
      resolve(result);
    }, mimeType, quality);
  });
}
