import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useAuthStore } from '@/stores/useAuthStore';
import { mapFirebaseUser } from '../services/auth.service';

/**
 * Subscribes once at app root to Firebase Auth state changes and syncs `useAuthStore`.
 */
export function useAuthListener(): void {
  const setUser = useAuthStore((s) => s.setUser);
  const setInitialized = useAuthStore((s) => s.setInitialized);
  const setLoading = useAuthStore((s) => s.setLoading);

  useEffect(() => {
    let isMounted = true;

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (!firebaseUser) {
        if (isMounted) {
          setUser(null);
          setLoading(false);
          setInitialized(true);
        }
        return;
      }

      setLoading(true);
      void mapFirebaseUser(firebaseUser)
        .then((mapped) => {
          if (isMounted) {
            setUser(mapped);
          }
        })
        .catch(() => {
          if (isMounted) {
            setUser(null);
          }
        })
        .finally(() => {
          if (isMounted) {
            setLoading(false);
            setInitialized(true);
          }
        });
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [setUser, setInitialized, setLoading]);
}
