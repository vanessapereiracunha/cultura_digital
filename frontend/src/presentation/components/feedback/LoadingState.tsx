import { Sidebar } from '../layout/Sidebar';

interface LoadingStateProps {
  message?: string;
  showSidebar?: boolean;
}

export default function LoadingState({ message = 'Carregando...', showSidebar = true }: LoadingStateProps) {
  if (!showSidebar) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background-light">
        <div className="text-center">
          <div className="relative mx-auto mb-4 h-12 w-12">
            <div className="absolute h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-primary"></div>
          </div>
          <p className="text-sm font-medium text-slate-600">{message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background-light">
      <Sidebar activeItem="disciplinas" />
      <main className="flex flex-1 items-center justify-center">
        <div className="text-center">
          <div className="relative mx-auto mb-4 h-12 w-12">
            <div className="absolute h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-primary"></div>
          </div>
          <p className="text-sm font-medium text-slate-600">{message}</p>
        </div>
      </main>
    </div>
  );
}