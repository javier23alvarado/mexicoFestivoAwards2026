import { runTransaction } from 'firebase/firestore';
import { FirebaseError } from 'firebase/app';
import { categoryDocRef, db, nomineeDocRef, voteDocRef } from '@/lib/firebase';
import { buildVoteId, maskPhoneNumber } from '@/lib/utils';
import type { Vote } from '@/types/awards.types';

export interface CastVotePayload {
  categoryId: string;
  nomineeId: string;
  voterUid: string;
  phoneNumber: string | null;
}

/**
 * Atomically records a single idempotent vote per (categoryId, voterUid) pair.
 * Enforces deterministic document ID `${categoryId}_${voterUid}` and checks
 * category open/unrevealed status inside a Firestore Transaction.
 */
export async function castVoteTransactional(payload: CastVotePayload): Promise<Vote> {
  const { categoryId, nomineeId, voterUid, phoneNumber } = payload;

  if (!phoneNumber) {
    throw new Error('Debes verificar tu número telefónico vía SMS para emitir tu voto.');
  }

  const voteId = buildVoteId(categoryId, voterUid);
  const catRef = categoryDocRef(categoryId);
  const nomRef = nomineeDocRef(nomineeId);
  const vRef = voteDocRef(voteId);

  try {
    return await runTransaction(db, async (transaction) => {
      const [categorySnap, nomineeSnap, existingVoteSnap] = await Promise.all([
        transaction.get(catRef),
        transaction.get(nomRef),
        transaction.get(vRef),
      ]);

      if (!categorySnap.exists()) {
        throw new Error('Esta categoría ya no existe.');
      }

      const category = categorySnap.data();
      if (category.isRevealed || !category.isOpen) {
        throw new Error('Las votaciones para esta categoría ya están cerradas.');
      }

      if (!nomineeSnap.exists()) {
        throw new Error('El nominado seleccionado ya no está disponible.');
      }

      const nominee = nomineeSnap.data();
      if (nominee.categoryId !== categoryId) {
        throw new Error('El nominado no pertenece a esta categoría.');
      }

      if (existingVoteSnap.exists()) {
        throw new Error('Ya registraste tu voto en esta categoría.');
      }

      const newVote: Vote = {
        id: voteId,
        categoryId,
        nomineeId,
        voterUid,
        phoneMasked: maskPhoneNumber(phoneNumber),
        createdAt: new Date(),
      };

      transaction.set(vRef, newVote);
      return newVote;
    });
  } catch (err: unknown) {
    if (err instanceof FirebaseError && err.code === 'permission-denied') {
      throw new Error(
        'No se pudo registrar tu voto. Verifica que tu sesión SMS esté activa y que no hayas votado antes en esta categoría.'
      );
    }
    throw err;
  }
}
