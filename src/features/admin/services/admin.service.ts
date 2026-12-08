import {
  addDoc,
  deleteDoc,
  getDocs,
  query,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  categoriesCollection,
  categoryDocRef,
  db,
  nomineeDocRef,
  nomineesCollection,
} from '@/lib/firebase';
import { seedDefaultCategories } from '@/features/voting/services/voting.service';
import {
  MAX_CATEGORIES,
  type Category,
  type Nominee,
  type TreePosition,
} from '@/types/awards.types';
import {
  deleteStoredImage,
  uploadCategoryPhoto,
  uploadNomineePortrait,
} from './storage.service';

export interface CreateCategoryInput {
  name: string;
  description: string;
  position: TreePosition;
  isOpen: boolean;
  allowCustomVote: boolean;
  photoUrl?: string;
  photoFile?: File;
}

export interface UpdateCategoryInput {
  categoryId: string;
  name: string;
  description: string;
  position: TreePosition;
  isOpen: boolean;
  allowCustomVote: boolean;
  photoUrl?: string;
  photoFile?: File;
  previousStoragePath?: string | null;
}

export interface RevealWinnerInput {
  categoryId: string;
  winnerId: string;
  winnerName: string;
  winnerPhotoUrl: string | null;
  winnerVoteCount: number;
  totalVotes: number;
}

export interface CreateNomineeInput {
  categoryId: string;
  name: string;
  subtitle: string;
  photoUrl?: string;
  photo?: File;
}

/**
 * Creates a new Award Category enforcing the 23-category maximum and unique tree slot.
 */
export async function createCategory(input: CreateCategoryInput): Promise<string> {
  const existingSnapshot = await getDocs(categoriesCollection());

  if (existingSnapshot.size >= MAX_CATEGORIES) {
    throw new Error(`Se alcanzó el límite de ${MAX_CATEGORIES} categorías en el árbol.`);
  }

  const slotTaken = existingSnapshot.docs.some(
    (docSnap) => docSnap.data().position === input.position
  );
  if (slotTaken) {
    throw new Error(`La esfera #${input.position} ya está ocupada por otra categoría.`);
  }

  let resolvedPhotoUrl: string | null = input.photoUrl?.trim() || null;
  let storagePath: string | null = null;

  if (input.photoFile) {
    const uploaded = await uploadCategoryPhoto(`pos_${input.position}`, input.photoFile);
    resolvedPhotoUrl = uploaded.photoUrl;
    storagePath = uploaded.storagePath;
  }

  const now = new Date();
  const newCategory: Category = {
    id: '',
    name: input.name,
    description: input.description,
    photoUrl: resolvedPhotoUrl,
    storagePath,
    position: input.position,
    isOpen: input.isOpen,
    allowCustomVote: input.allowCustomVote,
    isRevealed: false,
    winnerId: null,
    winnerName: null,
    winnerPhotoUrl: null,
    winnerVoteCount: null,
    totalVotes: null,
    winnerPercentage: null,
    revealedAt: null,
    createdAt: now,
    updatedAt: now,
  };

  try {
    const createdRef = await addDoc(categoriesCollection(), newCategory);
    return createdRef.id;
  } catch (err: unknown) {
    await deleteStoredImage(storagePath);
    throw err;
  }
}

/**
 * Updates an existing category while validating unique tree slot position and optional photo.
 */
export async function updateCategory(input: UpdateCategoryInput): Promise<void> {
  const existingSnapshot = await getDocs(categoriesCollection());
  const slotConflict = existingSnapshot.docs.find(
    (docSnap) => docSnap.id !== input.categoryId && docSnap.data().position === input.position
  );

  if (slotConflict) {
    throw new Error(
      `La esfera #${input.position} ya está asignada a "${slotConflict.data().name}".`
    );
  }

  let resolvedPhotoUrl: string | null = input.photoUrl?.trim() || null;
  let newStoragePath: string | null = input.previousStoragePath ?? null;

  if (input.photoFile) {
    const uploaded = await uploadCategoryPhoto(input.categoryId, input.photoFile);
    resolvedPhotoUrl = uploaded.photoUrl;
    newStoragePath = uploaded.storagePath;
  } else if (!resolvedPhotoUrl) {
    newStoragePath = null;
  }

  await updateDoc(categoryDocRef(input.categoryId), {
    name: input.name,
    description: input.description,
    photoUrl: resolvedPhotoUrl,
    storagePath: newStoragePath,
    position: input.position,
    isOpen: input.isOpen,
    allowCustomVote: input.allowCustomVote,
    updatedAt: Timestamp.now(),
  });

  if (
    input.previousStoragePath &&
    input.previousStoragePath !== newStoragePath
  ) {
    await deleteStoredImage(input.previousStoragePath);
  }
}

/**
 * Toggles whether a category accepts new votes.
 */
export async function toggleCategoryOpen(categoryId: string, isOpen: boolean): Promise<void> {
  await updateDoc(categoryDocRef(categoryId), {
    isOpen,
    updatedAt: Timestamp.now(),
  });
}

/**
 * Master Reveal operation:
 * Locks voting (`isOpen: false`), persists official winner (name + optional photo) & percentage,
 * and sets `isRevealed: true` to broadcast live across all connected clients.
 */
export async function revealCategoryWinner(input: RevealWinnerInput): Promise<void> {
  const percentage =
    input.totalVotes > 0 ? Math.round((input.winnerVoteCount / input.totalVotes) * 1000) / 10 : 0;

  await updateDoc(categoryDocRef(input.categoryId), {
    isOpen: false,
    isRevealed: true,
    winnerId: input.winnerId,
    winnerName: input.winnerName,
    winnerPhotoUrl: input.winnerPhotoUrl,
    winnerVoteCount: input.winnerVoteCount,
    totalVotes: input.totalVotes,
    winnerPercentage: percentage,
    revealedAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });
}

/**
 * Deletes a category along with all of its nominees and their stored photos.
 */
export async function deleteCategoryWithNominees(category: Category): Promise<void> {
  const nomineesQuery = query(nomineesCollection(), where('categoryId', '==', category.id));
  const nomineesSnapshot = await getDocs(nomineesQuery);

  const batch = writeBatch(db);
  const storagePaths: Array<string | null> = [category.storagePath];

  for (const docSnap of nomineesSnapshot.docs) {
    storagePaths.push(docSnap.data().storagePath);
    batch.delete(docSnap.ref);
  }

  batch.delete(categoryDocRef(category.id));
  await batch.commit();

  await Promise.all(storagePaths.map((path) => deleteStoredImage(path)));
}

/**
 * Creates a nominee supporting string-only OR string + photo (file upload or image URL).
 */
export async function createNominee(input: CreateNomineeInput): Promise<string> {
  let resolvedPhotoUrl = input.photoUrl?.trim() ?? '';
  let storagePath: string | null = null;

  if (input.photo) {
    const uploaded = await uploadNomineePortrait(input.categoryId, input.photo);
    resolvedPhotoUrl = uploaded.photoUrl;
    storagePath = uploaded.storagePath;
  }

  const nominee: Nominee = {
    id: '',
    categoryId: input.categoryId,
    name: input.name,
    subtitle: input.subtitle,
    photoUrl: resolvedPhotoUrl,
    storagePath,
    createdAt: new Date(),
  };

  try {
    const docRef = await addDoc(nomineesCollection(), nominee);
    return docRef.id;
  } catch (err: unknown) {
    await deleteStoredImage(storagePath);
    throw err;
  }
}

/**
 * Deletes a nominee document and cleans up its image in Firebase Storage.
 */
export async function deleteNominee(nominee: Nominee): Promise<void> {
  await deleteDoc(nomineeDocRef(nominee.id));
  await deleteStoredImage(nominee.storagePath);
}

/**
 * Restores any missing categories from the official 23-category list.
 */
export async function syncOfficialCategories(): Promise<number> {
  return seedDefaultCategories(true);
}
