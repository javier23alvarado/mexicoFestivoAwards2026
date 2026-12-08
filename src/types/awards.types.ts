import type { Timestamp } from 'firebase/firestore';

export const MAX_CATEGORIES = 23 as const;

export type TreePosition =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13
  | 14
  | 15
  | 16
  | 17
  | 18
  | 19
  | 20
  | 21
  | 22
  | 23;

export const TREE_POSITIONS: readonly TreePosition[] = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23,
] as const;

export type UserRole = 'guest' | 'admin';

export interface AuthUser {
  uid: string;
  username: string | null;
  email: string | null;
  role: UserRole;
}

/**
 * Domain model for an Award Category positioned on the interactive Christmas tree.
 * Supports text (name, description), optional cover photo, and open text or nominee voting.
 */
export interface Category {
  id: string;
  name: string;
  description: string;
  photoUrl: string | null;
  storagePath: string | null;
  position: TreePosition;
  isOpen: boolean;
  allowCustomVote: boolean;
  isRevealed: boolean;
  winnerId: string | null;
  winnerName: string | null;
  winnerPhotoUrl: string | null;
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
  photoUrl?: string | null;
  storagePath?: string | null;
  position: TreePosition;
  isOpen: boolean;
  allowCustomVote?: boolean;
  isRevealed: boolean;
  winnerId: string | null;
  winnerName?: string | null;
  winnerPhotoUrl?: string | null;
  winnerVoteCount: number | null;
  totalVotes: number | null;
  winnerPercentage: number | null;
  revealedAt: Timestamp | null;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

/**
 * Domain model for a Nominee within a Category (string name + optional photo).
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
 * Domain model for an immutable, idempotent Vote cast by any visitor with the link.
 * Document ID strictly follows `${categoryId}_${voterId}`.
 */
export interface Vote {
  id: string;
  categoryId: string;
  nomineeId: string;
  customNomineeName: string | null;
  voterId: string;
  createdAt: Date;
}

/**
 * Firestore persisted representation of Vote.
 */
export interface VoteDoc {
  categoryId: string;
  nomineeId: string;
  customNomineeName?: string | null;
  voterId?: string;
  voterUid?: string;
  createdAt: Timestamp;
}

/**
 * Composed winner view model for the Honor Roll and revealed ornaments.
 */
export interface WinnerDisplay {
  category: Category;
  winnerId: string;
  winnerName: string;
  winnerSubtitle: string;
  winnerPhotoUrl: string | null;
  percentage: number;
  voteCount: number;
  totalVotes: number;
}

/**
 * Real-time tally for a single nominee or free-text entry (Admin analytics).
 */
export interface NomineeTally {
  id: string;
  name: string;
  subtitle: string;
  photoUrl: string | null;
  isCustomEntry: boolean;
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
 * Type guard verifying a numeric value is a valid TreePosition (1..23).
 */
export function isTreePosition(value: number): value is TreePosition {
  return Number.isInteger(value) && value >= 1 && value <= MAX_CATEGORIES;
}
