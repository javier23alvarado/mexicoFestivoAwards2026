import { FirebaseError } from 'firebase/app';
import { signInWithEmailAndPassword, signOut, type User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { maskPhoneNumber } from '@/lib/utils';
import type { AuthUser, UserRole } from '@/types/awards.types';

/**
 * Resolves the authenticated user's role by checking Custom Claims first
 * and falling back to the `admins/{uid}` Firestore collection.
 */
export async function resolveUserRole(firebaseUser: User): Promise<UserRole> {
  try {
    const tokenResult = await firebaseUser.getIdTokenResult();
    if (tokenResult.claims['admin'] === true) {
      return 'admin';
    }
  } catch {
    // Fallback to Firestore check if token claims refresh fails
  }

  try {
    const adminSnap = await getDoc(doc(db, 'admins', firebaseUser.uid));
    if (adminSnap.exists()) {
      return 'admin';
    }
  } catch {
    // Expected when non-admin or offline
  }

  if (firebaseUser.phoneNumber) {
    return 'voter';
  }

  return 'guest';
}

/**
 * Converts a Firebase Auth User into our strictly typed domain AuthUser.
 */
export async function mapFirebaseUser(firebaseUser: User): Promise<AuthUser> {
  const role = await resolveUserRole(firebaseUser);
  return {
    uid: firebaseUser.uid,
    phoneNumber: firebaseUser.phoneNumber,
    phoneMasked: firebaseUser.phoneNumber ? maskPhoneNumber(firebaseUser.phoneNumber) : null,
    email: firebaseUser.email,
    role,
  };
}

/**
 * Signs in an administrator with Email/Password and enforces admin privileges.
 */
export async function signInAdmin(email: string, password: string): Promise<AuthUser> {
  const credential = await signInWithEmailAndPassword(auth, email, password);
  const mappedUser = await mapFirebaseUser(credential.user);

  if (mappedUser.role !== 'admin') {
    await signOut(auth);
    throw new Error('Esta cuenta no cuenta con permisos de administrador.');
  }

  return mappedUser;
}

/**
 * Signs out the current Firebase Auth session.
 */
export async function signOutUser(): Promise<void> {
  await signOut(auth);
}

/**
 * Maps Firebase Auth errors into clear Spanish user-facing messages.
 */
export function formatFirebaseAuthError(error: unknown): string {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case 'auth/invalid-phone-number':
        return 'El formato del número telefónico no es válido.';
      case 'auth/too-many-requests':
        return 'Demasiados intentos. Espera unos minutos antes de reintentar.';
      case 'auth/invalid-verification-code':
        return 'El código SMS ingresado es incorrecto. Verifica e intenta de nuevo.';
      case 'auth/code-expired':
        return 'El código SMS ha expirado. Solicita uno nuevo.';
      case 'auth/captcha-check-failed':
        return 'No se pudo validar reCAPTCHA. Recarga e intenta de nuevo.';
      case 'auth/quota-exceeded':
        return 'Se alcanzó temporalmente el límite de mensajes SMS.';
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Credenciales de administrador inválidas.';
      case 'auth/network-request-failed':
        return 'Sin conexión de red. Verifica tu acceso a internet.';
      default:
        return `Error de autenticación (${error.code}).`;
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Ocurrió un error inesperado al autenticar.';
}
