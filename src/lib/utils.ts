import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

/**
 * Merges Tailwind CSS classes safely while preserving specificity order.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Masks an E.164 phone number for privacy in the UI:
 * e.g. "+525512345678" -> "+52 •••• 5678"
 */
export function maskPhoneNumber(phone: string | null | undefined): string {
  if (!phone) return '';
  const cleaned = phone.replace(/\s+/g, '');
  const lastFour = cleaned.slice(-4);
  const countryMatch = cleaned.match(/^(\+\d{1,3})/);
  const prefix = countryMatch?.[1] ?? '+52';
  return `${prefix} •••• ${lastFour}`;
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
 * Creates the deterministic Firestore document ID for a vote: `${categoryId}_${uid}`.
 */
export function buildVoteId(categoryId: string, voterUid: string): string {
  return `${categoryId}_${voterUid}`;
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
