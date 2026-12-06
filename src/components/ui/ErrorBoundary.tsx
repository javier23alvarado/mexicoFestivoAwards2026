import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';
import { Button } from './Button';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: null };
  }

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Ocurrió un error inesperado al cargar la interfaz.',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[MexicoFestivo Awards] Uncaught UI error:', error, info.componentStack);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-beach-gala px-4">
          <div className="glass-card max-w-md rounded-3xl p-8 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gold-metallic text-espresso-900">
              <Sparkles className="h-6 w-6" />
            </div>
            <h1 className="font-display text-2xl font-bold text-espresso-900">
              Algo salió mal en la gala
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-taupe-600">
              {this.state.errorMessage}
            </p>
            <div className="mt-6">
              <Button
                variant="primary"
                leftIcon={<RefreshCw className="h-4 w-4" />}
                onClick={() => {
                  window.location.reload();
                }}
              >
                Recargar página
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
