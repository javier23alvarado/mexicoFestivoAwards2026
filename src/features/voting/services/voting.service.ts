import { getDocs, runTransaction, writeBatch } from 'firebase/firestore';
import { FirebaseError } from 'firebase/app';
import {
  categoriesCollection,
  categoryDocRef,
  db,
  nomineeDocRef,
  voteDocRef,
} from '@/lib/firebase';
import { DEFAULT_CATEGORIES } from '@/constants/defaultCategories';
import { buildVoteId, normalizeCustomNomineeKey } from '@/lib/utils';
import type { Category, Vote } from '@/types/awards.types';

export interface CastVotePayload {
  categoryId: string;
  nomineeId?: string;
  customNomineeName?: string;
  voterId: string;
}

/**
 * Atomically records a single idempotent vote per (categoryId, voterId) pair.
 * Open to anyone with the link (no phone/email login required) while enforcing
 * deterministic document ID `${categoryId}_${voterId}` and category open status.
 */
export async function castVoteTransactional(payload: CastVotePayload): Promise<Vote> {
  const { categoryId, voterId } = payload;
  const trimmedCustom = payload.customNomineeName?.trim() ?? '';
  const isCustomVote = !payload.nomineeId && trimmedCustom.length >= 2;

  if (!voterId || voterId.length < 16) {
    throw new Error('No se pudo identificar tu navegador para registrar el voto.');
  }

  if (!payload.nomineeId && !isCustomVote) {
    throw new Error('Selecciona un nominado o escribe tu propuesta antes de votar.');
  }

  const resolvedNomineeId = isCustomVote
    ? `custom:${normalizeCustomNomineeKey(trimmedCustom)}`
    : (payload.nomineeId ?? '');

  const voteId = buildVoteId(categoryId, voterId);
  const catRef = categoryDocRef(categoryId);
  const vRef = voteDocRef(voteId);

  try {
    return await runTransaction(db, async (transaction) => {
      const categorySnap = await transaction.get(catRef);
      const existingVoteSnap = await transaction.get(vRef);

      if (!categorySnap.exists()) {
        throw new Error('Esta categoría ya no existe.');
      }

      const category = categorySnap.data();
      if (category.isRevealed || !category.isOpen) {
        throw new Error('Las votaciones para esta categoría ya están cerradas.');
      }

      if (existingVoteSnap.exists()) {
        throw new Error('Ya registraste tu voto en esta categoría.');
      }

      if (!isCustomVote) {
        const nomRef = nomineeDocRef(resolvedNomineeId);
        const nomineeSnap = await transaction.get(nomRef);
        if (!nomineeSnap.exists()) {
          throw new Error('El nominado seleccionado ya no está disponible.');
        }
        if (nomineeSnap.data().categoryId !== categoryId) {
          throw new Error('El nominado no pertenece a esta categoría.');
        }
      }

      const newVote: Vote = {
        id: voteId,
        categoryId,
        nomineeId: resolvedNomineeId,
        customNomineeName: isCustomVote ? trimmedCustom : null,
        voterId,
        createdAt: new Date(),
      };

      transaction.set(vRef, newVote);
      return newVote;
    });
  } catch (err: unknown) {
    if (err instanceof FirebaseError && err.code === 'permission-denied') {
      throw new Error(
        'No se pudo registrar tu voto. Es posible que ya hayas votado en esta categoría o que la votación haya cerrado.'
      );
    }
    throw err;
  }
}

/**
 * Idempotently seeds all 23 official MexicoFestivo Awards 2026 categories into Firestore
 * if the collection is empty (or fills missing positions when `forceMissing` is true).
 */
export async function seedDefaultCategories(forceMissing = false): Promise<number> {
  const existingSnapshot = await getDocs(categoriesCollection());
  if (!forceMissing && !existingSnapshot.empty) {
    return 0;
  }

  const usedPositions = new Set<number>(
    existingSnapshot.docs.map((docSnap) => docSnap.data().position)
  );
  const existingIds = new Set<string>(existingSnapshot.docs.map((docSnap) => docSnap.id));

  const batch = writeBatch(db);
  const now = new Date();
  let createdCount = 0;

  for (const seed of DEFAULT_CATEGORIES) {
    if (existingIds.has(seed.id) || usedPositions.has(seed.position)) {
      continue;
    }

    const category: Category = {
      id: seed.id,
      name: seed.name,
      description: seed.description,
      photoUrl: null,
      storagePath: null,
      position: seed.position,
      isOpen: true,
      allowCustomVote: true,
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

    batch.set(categoryDocRef(seed.id), category);
    createdCount += 1;
  }

  if (createdCount > 0) {
    await batch.commit();
  }

  return createdCount;
}
