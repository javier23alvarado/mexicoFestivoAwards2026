import type { Timestamp } from 'firebase/firestore';

export const MAX_CATEGORIES = 10 as const;

export type TreePosition = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export const TREE_POSITIONS: readonly TreePosition[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

export type UserRole = 'guest' | 'voter' | 'admin';

export interface AuthUser {
  uid: string;
  phoneNumber: string | null;
  phoneMasked: string | null;
  email: string | null;
  role: UserRole;
}

/**
 * Domain model for an Award Category positioned on the interactive Christmas tree.
 */
export interface Category {
  id: string;
  name: string;
  description: string;
  position: TreePosition;
  isOpen: boolean;
  isRevealed: boolean;
  winnerId: string | null;
  winnerVoteCount: number | null;
  totalVotes: number | null;
  winnerPercentage: number | null;
  revealedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Firestore persisted representation of Category.
 */
export interface CategoryDoc {
  name: string;
  description: string;
  position: TreePosition;
  isOpen: boolean;
  isRevealed: boolean;
  winnerId: string | null;
  winnerVoteCount: number | null;
  totalVotes: number | null;
  winnerPercentage: number | null;
  revealedAt: Timestamp | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

/**
 * Domain model for a Nominee within a Category.
 */
export interface Nominee {
  id: string;
  categoryId: string;
  name: string;
  subtitle: string;
  photoUrl: string;
  storagePath: string | null;
  createdAt: Date;
}

/**
 * Firestore persisted representation of Nominee.
 */
export interface NomineeDoc {
  categoryId: string;
  name: string;
  subtitle: string;
  photoUrl: string;
  storagePath: string | null;
  createdAt: Timestamp;
}

/**
 * Domain model for an immutable, idempotent Vote.
 * Document ID strictly follows `${categoryId}_${voterUid}`.
 */
export interface Vote {
  id: string;
  categoryId: string;
  nomineeId: string;
  voterUid: string;
  phoneMasked: string;
  createdAt: Date;
}

/**
 * Firestore persisted representation of Vote.
 */
export interface VoteDoc {
  categoryId: string;
  nomineeId: string;
  voterUid: string;
  phoneMasked: string;
  createdAt: Timestamp;
}

/**
 * Composed winner view model for the Honor Roll and revealed ornaments.
 */
export interface WinnerDisplay {
  category: Category;
  winner: Nominee;
  percentage: number;
  voteCount: number;
  totalVotes: number;
}

/**
 * Real-time tally for a single nominee (Admin analytics).
 */
export interface NomineeTally {
  nominee: Nominee;
  votes: number;
  percentage: number;
}

/**
 * Real-time aggregated analytics per category (Admin analytics).
 */
export interface CategoryAnalytics {
  category: Category;
  totalVotes: number;
  tallies: NomineeTally[];
  leaders: NomineeTally[];
  hasTie: boolean;
}

/**
 * Type guard verifying a numeric value is a valid TreePosition (1..10).
 */
export function isTreePosition(value: number): value is TreePosition {
  return Number.isInteger(value) && value >= 1 && value <= 10;
}
