import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

const VOTER_ID_STORAGE_KEY = 'mf_awards_2026_voter_id';

/**
 * Merges Tailwind CSS classes safely while preserving specificity order.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Formats a numeric percentage with 1 decimal or integer precision.
 */
export function formatPercentage(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '0%';
  }
  const rounded = Math.round(value * 10) / 10;
  return `${Number.isInteger(rounded) ? rounded.toFixed(0) : rounded.toFixed(1)}%`;
}

/**
 * Creates the deterministic Firestore document ID for a vote: `${categoryId}_${voterId}`.
 */
export function buildVoteId(categoryId: string, voterId: string): string {
  return `${categoryId}_${voterId}`;
}

/**
 * Generates or retrieves a persistent anonymous voter identifier stored in localStorage.
 * Enables instant link-based voting without login while enforcing 1 vote per category per device.
 */
export function getOrCreateVoterId(): string {
  if (typeof window === 'undefined') {
    return 'ssr_voter_placeholder';
  }

  try {
    const existing = window.localStorage.getItem(VOTER_ID_STORAGE_KEY);
    if (existing && existing.length >= 16) {
      return existing;
    }

    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? `voter_${crypto.randomUUID().replace(/-/g, '')}`
        : `voter_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 14)}`;

    window.localStorage.setItem(VOTER_ID_STORAGE_KEY, generated);
    return generated;
  } catch {
    return `voter_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 14)}`;
  }
}

/**
 * Normalizes a custom free-text nominee string for consistent grouping in live analytics.
 */
export function normalizeCustomNomineeKey(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 60);
}

/**
 * Computes a lowercase hex SHA-256 digest using Web Crypto API.
 */
export async function sha256Hex(input: string): Promise<string> {
  const encoded = new TextEncoder().encode(input);
  const hashBuffer = await crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(hashBuffer))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Extracts initials from a person or category name for avatar fallbacks.
 */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MF';
  const first = parts[0]?.charAt(0) ?? '';
  const second = parts.length > 1 ? (parts[parts.length - 1]?.charAt(0) ?? '') : '';
  return `${first}${second}`.toUpperCase();
}
