import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { sha256Hex } from '@/lib/utils';
import type { AuthUser } from '@/types/awards.types';

const ADMIN_SESSION_STORAGE_KEY = 'mf_awards_2026_admin_session';

/**
 * Restores a verified admin session from sessionStorage (tab-scoped).
 */
export function getStoredAdminSession(): AuthUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(ADMIN_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'uid' in parsed &&
      'role' in parsed &&
      (parsed as { role: unknown }).role === 'admin'
    ) {
      const candidate = parsed as AuthUser;
      return {
        uid: candidate.uid,
        username: candidate.username ?? 'admin',
        email: candidate.email ?? null,
        role: 'admin',
      };
    }
    return null;
  } catch {
    return null;
  }
}

function saveAdminSession(user: AuthUser): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(ADMIN_SESSION_STORAGE_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage quota errors
  }
}

function clearAdminSession(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

/**
 * Authenticates the administrator using username + SHA-256 verified password hash
 * configured via environment variables (no plaintext secrets in public source code).
 * If Firebase Email/Password auth is also configured for the account, signs in silently.
 */
export async function signInAdmin(username: string, password: string): Promise<AuthUser> {
  const expectedUsername = (import.meta.env.VITE_ADMIN_USERNAME || 'admin').trim().toLowerCase();
  const expectedPasswordHash = (import.meta.env.VITE_ADMIN_PASSWORD_HASH || '').trim().toLowerCase();

  if (!expectedPasswordHash) {
    throw new Error(
      'Falta configurar VITE_ADMIN_PASSWORD_HASH en las variables de entorno del proyecto.'
    );
  }

  const normalizedUser = username.trim().toLowerCase();
  const providedHash = await sha256Hex(password);

  if (normalizedUser !== expectedUsername || providedHash !== expectedPasswordHash) {
    throw new Error('Usuario o contraseña de administrador incorrectos.');
  }

  // Optional silent Firebase Auth sync if Email/Password provider is enabled
  let firebaseUid = `admin_${normalizedUser}`;
  let firebaseEmail: string | null = `${normalizedUser}@mexicofestivoawards2026.web.app`;
  try {
    const credential = await signInWithEmailAndPassword(auth, firebaseEmail, password);
    firebaseUid = credential.user.uid;
    firebaseEmail = credential.user.email;
  } catch {
    // Local hashed-env admin session remains valid even when Firebase Email Auth is not configured
  }

  const adminUser: AuthUser = {
    uid: firebaseUid,
    username: expectedUsername,
    email: firebaseEmail,
    role: 'admin',
  };

  saveAdminSession(adminUser);
  return adminUser;
}

/**
 * Signs out the administrator session cleanly.
 */
export async function signOutUser(): Promise<void> {
  clearAdminSession();
  try {
    await signOut(auth);
  } catch {
    // Ignore if no active Firebase Auth session
  }
}

/**
 * Formats auth errors into clear Spanish messages.
 */
export function formatAuthError(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return 'Ocurrió un error inesperado al iniciar sesión.';
}
