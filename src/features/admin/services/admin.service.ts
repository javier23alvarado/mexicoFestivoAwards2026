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
import { MAX_CATEGORIES, type Category, type Nominee, type TreePosition } from '@/types/awards.types';
import { deleteNomineePortrait, uploadNomineePortrait } from './storage.service';

export interface CreateCategoryInput {
  name: string;
  description: string;
  position: TreePosition;
  isOpen: boolean;
}

export interface UpdateCategoryInput {
  categoryId: string;
  name: string;
  description: string;
  position: TreePosition;
  isOpen: boolean;
}

export interface RevealWinnerInput {
  categoryId: string;
  winnerId: string;
  winnerVoteCount: number;
  totalVotes: number;
}

export interface CreateNomineeInput {
  categoryId: string;
  name: string;
  subtitle: string;
  photo: File;
}

/**
 * Creates a new Award Category enforcing the strict 10-category maximum and unique tree slot.
 */
export async function createCategory(input: CreateCategoryInput): Promise<string> {
  const existingSnapshot = await getDocs(categoriesCollection());

  if (existingSnapshot.size >= MAX_CATEGORIES) {
    throw new Error(`Se alcanzó el límite estricto de ${MAX_CATEGORIES} categorías en el árbol.`);
  }

  const slotTaken = existingSnapshot.docs.some((docSnap) => docSnap.data().position === input.position);
  if (slotTaken) {
    throw new Error(`La esfera #${input.position} ya está ocupada por otra categoría.`);
  }

  const now = new Date();
  const newCategory: Category = {
    id: '',
    name: input.name,
    description: input.description,
    position: input.position,
    isOpen: input.isOpen,
    isRevealed: false,
    winnerId: null,
    winnerVoteCount: null,
    totalVotes: null,
    winnerPercentage: null,
    revealedAt: null,
    createdAt: now,
    updatedAt: now,
  };

  const createdRef = await addDoc(categoriesCollection(), newCategory);
  return createdRef.id;
}

/**
 * Updates an existing category while validating unique tree slot position.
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

  await updateDoc(categoryDocRef(input.categoryId), {
    name: input.name,
    description: input.description,
    position: input.position,
    isOpen: input.isOpen,
    updatedAt: Timestamp.now(),
  });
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
 * Locks voting (`isOpen: false`), persists official winner & percentage,
 * and sets `isRevealed: true` to broadcast live across all connected clients.
 */
export async function revealCategoryWinner(input: RevealWinnerInput): Promise<void> {
  const percentage =
    input.totalVotes > 0 ? Math.round((input.winnerVoteCount / input.totalVotes) * 1000) / 10 : 0;

  await updateDoc(categoryDocRef(input.categoryId), {
    isOpen: false,
    isRevealed: true,
    winnerId: input.winnerId,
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
export async function deleteCategoryWithNominees(categoryId: string): Promise<void> {
  const nomineesQuery = query(nomineesCollection(), where('categoryId', '==', categoryId));
  const nomineesSnapshot = await getDocs(nomineesQuery);

  const batch = writeBatch(db);
  const storagePaths: Array<string | null> = [];

  for (const docSnap of nomineesSnapshot.docs) {
    storagePaths.push(docSnap.data().storagePath);
    batch.delete(docSnap.ref);
  }

  batch.delete(categoryDocRef(categoryId));
  await batch.commit();

  await Promise.all(storagePaths.map((path) => deleteNomineePortrait(path)));
}

/**
 * Uploads nominee photo to Firebase Storage and persists the Nominee document.
 */
export async function createNominee(input: CreateNomineeInput): Promise<string> {
  const uploaded = await uploadNomineePortrait(input.categoryId, input.photo);

  const nominee: Nominee = {
    id: '',
    categoryId: input.categoryId,
    name: input.name,
    subtitle: input.subtitle,
    photoUrl: uploaded.photoUrl,
    storagePath: uploaded.storagePath,
    createdAt: new Date(),
  };

  try {
    const docRef = await addDoc(nomineesCollection(), nominee);
    return docRef.id;
  } catch (err: unknown) {
    await deleteNomineePortrait(uploaded.storagePath);
    throw err;
  }
}

/**
 * Deletes a nominee document and cleans up its image in Firebase Storage.
 */
export async function deleteNominee(nominee: Nominee): Promise<void> {
  await deleteDoc(nomineeDocRef(nominee.id));
  await deleteNomineePortrait(nominee.storagePath);
}
