import { Link, useLocation } from 'react-router-dom';
import { LogOut, Phone, ShieldCheck, Sparkles, Wifi, WifiOff } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';
import { useUiStore } from '@/stores/useUiStore';
import { signOutUser } from '@/features/auth/services/auth.service';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export function Header() {
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const isRealtimeConnected = useUiStore((s) => s.isRealtimeConnected);
  const openAuthModal = useUiStore((s) => s.openAuthModal);
  const addToast = useUiStore((s) => s.addToast);

  const isAdminRoute = location.pathname.startsWith('/admin');

  const handleSignOut = async () => {
    try {
      await signOutUser();
      addToast({
        title: 'Sesión cerrada',
        description: 'Puedes volver a iniciar sesión en cualquier momento.',
        variant: 'info',
      });
    } catch {
      addToast({
        title: 'No se pudo cerrar la sesión',
        description: 'Intenta nuevamente en unos segundos.',
        variant: 'error',
      });
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-sand-200/80 bg-sand-50/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="group flex items-center gap-3 focus:outline-none">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gold-metallic shadow-gold-subtle transition-transform duration-300 group-hover:scale-105">
            <Sparkles className="h-5 w-5 text-espresso-900" />
          </div>
          <div className="leading-tight">
            <span className="block font-display text-lg font-bold tracking-tight text-espresso-900 sm:text-xl">
              MexicoFestivo{' '}
              <span className="gold-text-gradient font-semibold">Awards 2026</span>
            </span>
            <span className="hidden text-[11px] font-medium uppercase tracking-[0.2em] text-taupe-600 sm:block">
              Gala Navideña en la Playa
            </span>
          </div>
        </Link>

        {/* Right Status & Session Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Live Realtime Indicator */}
          <Badge
            variant={isRealtimeConnected ? 'palm' : 'sand'}
            className="hidden sm:inline-flex"
            title={
              isRealtimeConnected
                ? 'Sincronizado en tiempo real con Cloud Firestore'
                : 'Conectando al servidor en tiempo real'
            }
          >
            {isRealtimeConnected ? (
              <>
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-palm-500 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-palm-500" />
                </span>
                <Wifi className="h-3 w-3" />
                <span>En vivo</span>
              </>
            ) : (
              <>
                <WifiOff className="h-3 w-3" />
                <span>Sincronizando</span>
              </>
            )}
          </Badge>

          {/* Admin Quick Link */}
          {user?.role === 'admin' ? (
            <Link to={isAdminRoute ? '/' : '/admin'}>
              <Button
                variant="outline"
                size="sm"
                leftIcon={<ShieldCheck className="h-3.5 w-3.5 text-gold-600" />}
              >
                <span className="hidden md:inline">
                  {isAdminRoute ? 'Ver Gala Pública' : 'Panel Admin'}
                </span>
                <span className="md:hidden">{isAdminRoute ? 'Gala' : 'Admin'}</span>
              </Button>
            </Link>
          ) : null}

          {/* Session State */}
          {user ? (
            <div className="flex items-center gap-2 rounded-2xl border border-sand-200 bg-white/80 px-3 py-1.5 backdrop-blur-sm">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-espresso-900">
                {user.role === 'admin' ? (
                  <ShieldCheck className="h-3.5 w-3.5 text-gold-600" />
                ) : (
                  <Phone className="h-3.5 w-3.5 text-palm-500" />
                )}
                <span className="max-w-[130px] truncate sm:max-w-[180px]">
                  {user.phoneMasked ?? user.email ?? 'Invitado'}
                </span>
              </div>
              <button
                type="button"
                onClick={handleSignOut}
                title="Cerrar sesión"
                aria-label="Cerrar sesión"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-taupe-600 transition-colors hover:bg-sand-100 hover:text-espresso-900"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Phone className="h-3.5 w-3.5" />}
              onClick={openAuthModal}
            >
              <span>Acceso</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
