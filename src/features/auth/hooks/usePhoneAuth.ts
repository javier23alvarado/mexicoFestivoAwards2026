import { useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  RecaptchaVerifier,
  signInWithPhoneNumber,
  type ConfirmationResult,
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { maskPhoneNumber } from '@/lib/utils';
import type { AuthUser } from '@/types/awards.types';
import { formatFirebaseAuthError, mapFirebaseUser } from '../services/auth.service';
import { useAuthStore } from '@/stores/useAuthStore';

export type PhoneAuthStep = 'phone' | 'otp';

interface UsePhoneAuthReturn {
  step: PhoneAuthStep;
  recaptchaContainerId: string;
  targetPhoneMasked: string | null;
  isSending: boolean;
  isVerifying: boolean;
  error: string | null;
  sendCode: (e164Phone: string) => Promise<boolean>;
  verifyCode: (otpCode: string) => Promise<AuthUser | null>;
  resetFlow: () => void;
}

/**
 * Encapsulates Firebase Phone Auth (SMS OTP) and invisible `RecaptchaVerifier` lifecycle.
 * Safely creates, clears, and recreates the verifier on retry or unmount.
 */
export function usePhoneAuth(): UsePhoneAuthReturn {
  const reactId = useId().replace(/:/g, '');
  const recaptchaContainerId = `recaptcha-container-${reactId}`;

  const verifierRef = useRef<RecaptchaVerifier | null>(null);
  const confirmationRef = useRef<ConfirmationResult | null>(null);

  const [step, setStep] = useState<PhoneAuthStep>('phone');
  const [targetPhoneMasked, setTargetPhoneMasked] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setUser = useAuthStore((s) => s.setUser);

  const clearRecaptcha = useCallback(() => {
    if (verifierRef.current) {
      try {
        verifierRef.current.clear();
      } catch {
        // Ignore clear errors if DOM container was already removed
      }
      verifierRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearRecaptcha();
    };
  }, [clearRecaptcha]);

  const getOrCreateVerifier = useCallback((): RecaptchaVerifier => {
    clearRecaptcha();
    const verifier = new RecaptchaVerifier(auth, recaptchaContainerId, {
      size: 'invisible',
      callback: () => {
        // reCAPTCHA solved automatically
      },
      'expired-callback': () => {
        setError('La verificación de seguridad expiró. Intenta nuevamente.');
        clearRecaptcha();
      },
    });
    verifierRef.current = verifier;
    return verifier;
  }, [clearRecaptcha, recaptchaContainerId]);

  const sendCode = useCallback(
    async (e164Phone: string): Promise<boolean> => {
      setError(null);
      setIsSending(true);
      try {
        const verifier = getOrCreateVerifier();
        const confirmation = await signInWithPhoneNumber(auth, e164Phone, verifier);
        confirmationRef.current = confirmation;
        setTargetPhoneMasked(maskPhoneNumber(e164Phone));
        setStep('otp');
        return true;
      } catch (err: unknown) {
        clearRecaptcha();
        setError(formatFirebaseAuthError(err));
        return false;
      } finally {
        setIsSending(false);
      }
    },
    [clearRecaptcha, getOrCreateVerifier]
  );

  const verifyCode = useCallback(
    async (otpCode: string): Promise<AuthUser | null> => {
      if (!confirmationRef.current) {
        setError('Primero solicita tu código de verificación por SMS.');
        return null;
      }

      setError(null);
      setIsVerifying(true);
      try {
        const credential = await confirmationRef.current.confirm(otpCode);
        const mappedUser = await mapFirebaseUser(credential.user);
        setUser(mappedUser);
        return mappedUser;
      } catch (err: unknown) {
        setError(formatFirebaseAuthError(err));
        return null;
      } finally {
        setIsVerifying(false);
      }
    },
    [setUser]
  );

  const resetFlow = useCallback(() => {
    clearRecaptcha();
    confirmationRef.current = null;
    setStep('phone');
    setTargetPhoneMasked(null);
    setError(null);
  }, [clearRecaptcha]);

  return {
    step,
    recaptchaContainerId,
    targetPhoneMasked,
    isSending,
    isVerifying,
    error,
    sendCode,
    verifyCode,
    resetFlow,
  };
}
