import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { storage } from '@/lib/firebase';
import { compressNomineeImage } from '../utils/imageCompression';

export interface UploadedImageAsset {
  photoUrl: string;
  storagePath: string;
}

/**
 * Validates, compresses client-side, and uploads a nominee portrait to Firebase Storage.
 */
export async function uploadNomineePortrait(
  categoryId: string,
  rawFile: File
): Promise<UploadedImageAsset> {
  const optimizedFile = await compressNomineeImage(rawFile);
  const safeName = optimizedFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `nominees/${categoryId}/${Date.now()}_${safeName}`;
  const storageRef = ref(storage, storagePath);

  await uploadBytes(storageRef, optimizedFile, {
    contentType: optimizedFile.type,
    cacheControl: 'public, max-age=31536000',
  });

  const photoUrl = await getDownloadURL(storageRef);
  return { photoUrl, storagePath };
}

/**
 * Validates, compresses client-side, and uploads an optional category cover photo.
 */
export async function uploadCategoryPhoto(
  categoryKey: string,
  rawFile: File
): Promise<UploadedImageAsset> {
  const optimizedFile = await compressNomineeImage(rawFile);
  const safeName = optimizedFile.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const storagePath = `categories/${categoryKey}/${Date.now()}_${safeName}`;
  const storageRef = ref(storage, storagePath);

  await uploadBytes(storageRef, optimizedFile, {
    contentType: optimizedFile.type,
    cacheControl: 'public, max-age=31536000',
  });

  const photoUrl = await getDownloadURL(storageRef);
  return { photoUrl, storagePath };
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
