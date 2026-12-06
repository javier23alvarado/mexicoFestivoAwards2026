import {
  Timestamp,
  type FirestoreDataConverter,
  type QueryDocumentSnapshot,
  type SnapshotOptions,
  type WithFieldValue,
} from 'firebase/firestore';
import {
  isTreePosition,
  type Category,
  type CategoryDoc,
  type Nominee,
  type NomineeDoc,
  type TreePosition,
  type Vote,
  type VoteDoc,
} from '@/types/awards.types';

function toDateOrNow(value: Timestamp | null | undefined): Date {
  return value ? value.toDate() : new Date();
}

function toTimestamp(value: Date | null): Timestamp | null {
  return value ? Timestamp.fromDate(value) : null;
}

function sanitizePosition(pos: number): TreePosition {
  return isTreePosition(pos) ? pos : 1;
}

/**
 * Typed FirestoreDataConverter for the `categories` collection.
 * Guarantees end-to-end type safety between Firestore documents and React state.
 */
export const categoryConverter: FirestoreDataConverter<Category, CategoryDoc> = {
  toFirestore(category: WithFieldValue<Category>): WithFieldValue<CategoryDoc> {
    const createdAt = category.createdAt instanceof Date
      ? Timestamp.fromDate(category.createdAt)
      : Timestamp.now();
    const updatedAt = category.updatedAt instanceof Date
      ? Timestamp.fromDate(category.updatedAt)
      : Timestamp.now();
    const revealedAt =
      category.revealedAt instanceof Date ? toTimestamp(category.revealedAt) : null;

    return {
      name: category.name,
      description: category.description,
      position: category.position,
      isOpen: category.isOpen,
      isRevealed: category.isRevealed,
      winnerId: category.winnerId,
      winnerVoteCount: category.winnerVoteCount,
      totalVotes: category.totalVotes,
      winnerPercentage: category.winnerPercentage,
      revealedAt,
      createdAt,
      updatedAt,
    };
  },
  fromFirestore(
    snapshot: QueryDocumentSnapshot<CategoryDoc>,
    options?: SnapshotOptions
  ): Category {
    const data = snapshot.data(options);
    return {
      id: snapshot.id,
      name: data.name,
      description: data.description,
      position: sanitizePosition(data.position),
      isOpen: data.isOpen,
      isRevealed: data.isRevealed,
      winnerId: data.winnerId,
      winnerVoteCount: data.winnerVoteCount,
      totalVotes: data.totalVotes,
      winnerPercentage: data.winnerPercentage,
      revealedAt: data.revealedAt ? data.revealedAt.toDate() : null,
      createdAt: toDateOrNow(data.createdAt),
      updatedAt: toDateOrNow(data.updatedAt),
    };
  },
};

/**
 * Typed FirestoreDataConverter for the `nominees` collection.
 */
export const nomineeConverter: FirestoreDataConverter<Nominee, NomineeDoc> = {
  toFirestore(nominee: WithFieldValue<Nominee>): WithFieldValue<NomineeDoc> {
    const createdAt = nominee.createdAt instanceof Date
      ? Timestamp.fromDate(nominee.createdAt)
      : Timestamp.now();

    return {
      categoryId: nominee.categoryId,
      name: nominee.name,
      subtitle: nominee.subtitle,
      photoUrl: nominee.photoUrl,
      storagePath: nominee.storagePath,
      createdAt,
    };
  },
  fromFirestore(
    snapshot: QueryDocumentSnapshot<NomineeDoc>,
    options?: SnapshotOptions
  ): Nominee {
    const data = snapshot.data(options);
    return {
      id: snapshot.id,
      categoryId: data.categoryId,
      name: data.name,
      subtitle: data.subtitle,
      photoUrl: data.photoUrl,
      storagePath: data.storagePath,
      createdAt: toDateOrNow(data.createdAt),
    };
  },
};

/**
 * Typed FirestoreDataConverter for the `votes` collection.
 */
export const voteConverter: FirestoreDataConverter<Vote, VoteDoc> = {
  toFirestore(vote: WithFieldValue<Vote>): WithFieldValue<VoteDoc> {
    const createdAt = vote.createdAt instanceof Date
      ? Timestamp.fromDate(vote.createdAt)
      : Timestamp.now();

    return {
      categoryId: vote.categoryId,
      nomineeId: vote.nomineeId,
      voterUid: vote.voterUid,
      phoneMasked: vote.phoneMasked,
      createdAt,
    };
  },
  fromFirestore(
    snapshot: QueryDocumentSnapshot<VoteDoc>,
    options?: SnapshotOptions
  ): Vote {
    const data = snapshot.data(options);
    return {
      id: snapshot.id,
      categoryId: data.categoryId,
      nomineeId: data.nomineeId,
      voterUid: data.voterUid,
      phoneMasked: data.phoneMasked,
      createdAt: toDateOrNow(data.createdAt),
    };
  },
};
