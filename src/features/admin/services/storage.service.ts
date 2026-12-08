import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { storage } from '@/lib/firebase';
import { compressImageToDataUrl, compressNomineeImage } from '../utils/imageCompression';

export interface UploadedImageAsset {
  photoUrl: string;
  storagePath: string | null;
}

/**
 * Validates, compresses client-side, and uploads a nominee portrait to Firebase Storage.
 * Automatically falls back to a compact compressed WebP Data URL if Storage is not yet enabled.
 */
export async function uploadNomineePortrait(
  categoryId: string,
  rawFile: File
): Promise<UploadedImageAsset> {
  const optimizedFile = await compressNomineeImage(rawFile);
  const safeName = optimizedFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `nominees/${categoryId}/${Date.now()}_${safeName}`;
  const storageRef = ref(storage, storagePath);

  try {
    await uploadBytes(storageRef, optimizedFile, {
      contentType: optimizedFile.type,
      cacheControl: 'public, max-age=31536000',
    });

    const photoUrl = await getDownloadURL(storageRef);
    return { photoUrl, storagePath };
  } catch {
    const dataUrl = await compressImageToDataUrl(rawFile);
    return { photoUrl: dataUrl, storagePath: null };
  }
}

/**
 * Validates, compresses client-side, and uploads an optional category cover photo.
 * Automatically falls back to a compact compressed WebP Data URL if Storage is not yet enabled.
 */
export async function uploadCategoryPhoto(
  categoryKey: string,
  rawFile: File
): Promise<UploadedImageAsset> {
  const optimizedFile = await compressNomineeImage(rawFile);
  const safeName = optimizedFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `categories/${categoryKey}/${Date.now()}_${safeName}`;
  const storageRef = ref(storage, storagePath);

  try {
    await uploadBytes(storageRef, optimizedFile, {
      contentType: optimizedFile.type,
      cacheControl: 'public, max-age=31536000',
    });

    const photoUrl = await getDownloadURL(storageRef);
    return { photoUrl, storagePath };
  } catch {
    const dataUrl = await compressImageToDataUrl(rawFile);
    return { photoUrl: dataUrl, storagePath: null };
  }
}

/**
 * Deletes an uploaded image from Firebase Storage safely.
 */
export async function deleteStoredImage(storagePath: string | null): Promise<void> {
  if (!storagePath) return;
  try {
    await deleteObject(ref(storage, storagePath));
  } catch {
    // Ignore if already deleted from Storage
  }
}
