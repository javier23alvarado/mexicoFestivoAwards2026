import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';
import { adminLoginSchema, type AdminLoginValues } from '@/features/auth/schemas/auth.schemas';
import { useAdminAuth } from '@/features/auth/hooks/useAdminAuth';
import { useAuthStore } from '@/stores/useAuthStore';
import { useUiStore } from '@/stores/useUiStore';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const addToast = useUiStore((s) => s.addToast);
  const { login, isLoading, error } = useAdminAuth();

  const form = useForm<AdminLoginValues>({
    resolver: zodResolver(adminLoginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  useEffect(() => {
    if (user?.role === 'admin') {
      void navigate('/admin', { replace: true });
    }
  }, [navigate, user]);

  const handleSubmit = form.handleSubmit(async (values) => {
    const adminUser = await login(values.email, values.password);
    if (adminUser) {
      addToast({
        title: 'Acceso concedido',
        description: 'Bienvenido al Panel de Administración de MexicoFestivo Awards 2026.',
        variant: 'gold',
      });
      void navigate('/admin', { replace: true });
    }
  });

  return (
    <main className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="glass-card rounded-3xl p-7 sm:p-8">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gold-metallic text-espresso-900 shadow-gold-subtle">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h1 className="font-display text-2xl font-bold text-espresso-900">
            Acceso Administrador
          </h1>
          <p className="mt-1 text-xs leading-relaxed text-taupe-600">
            Ingresa con tu cuenta autorizada mediante Custom Claims o la colección{' '}
            <code className="rounded bg-sand-100 px-1 py-0.5 text-espresso-900">admins</code>.
          </p>
        </div>

        {error ? (
          <div
            role="alert"
            className="mb-4 rounded-xl border border-red-300 bg-red-50/90 px-4 py-3 text-xs font-medium text-red-800"
          >
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <Input
            label="Correo electrónico"
            type="email"
            autoComplete="email"
            placeholder="admin@mexicofestivo.mx"
            error={form.formState.errors.email?.message}
            {...form.register('email')}
          />

          <Input
            label="Contraseña"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            error={form.formState.errors.password?.message}
            {...form.register('password')}
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isLoading}
            leftIcon={<Lock className="h-4 w-4" />}
            className="mt-2 w-full"
          >
            Iniciar sesión
          </Button>
        </form>

        <div className="mt-6 border-t border-sand-200 pt-4 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-taupe-600 transition-colors hover:text-espresso-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Volver a la gala pública
          </Link>
        </div>
      </div>
    </main>
  );
}
