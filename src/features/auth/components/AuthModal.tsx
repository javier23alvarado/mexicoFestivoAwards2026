import { Modal } from '@/components/ui/Modal';
import { useUiStore } from '@/stores/useUiStore';
import { PhoneAuthFlow } from './PhoneAuthFlow';

export function AuthModal() {
  const isAuthModalOpen = useUiStore((s) => s.isAuthModalOpen);
  const closeAuthModal = useUiStore((s) => s.closeAuthModal);
  const addToast = useUiStore((s) => s.addToast);

  return (
    <Modal
      isOpen={isAuthModalOpen}
      onClose={closeAuthModal}
      title="Acceso de Votante"
      subtitle="Inicia sesión con tu celular para votar en las 10 categorías de la gala."
      maxWidthClass="max-w-md"
    >
      <PhoneAuthFlow
        submitLabel="Verificar e ingresar"
        onCancel={closeAuthModal}
        onAuthenticated={(user) => {
          closeAuthModal();
          addToast({
            title: '¡Bienvenido a la Gala!',
            description: user.phoneMasked
              ? `Sesión verificada con ${user.phoneMasked}.`
              : 'Tu sesión fue verificada correctamente.',
            variant: 'gold',
          });
        }}
      />
    </Modal>
  );
}
