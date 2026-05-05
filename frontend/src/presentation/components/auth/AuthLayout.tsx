import type { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="flex w-full h-screen">
      <div className="hidden lg:flex w-1/2 bg-deep-blue flex-col justify-between p-12 text-white relative">
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] bg-white/5 rounded-full blur-3xl"></div>
          <div className="absolute bottom-[10%] right-[10%] w-[30%] h-[30%] bg-primary/20 rounded-full blur-3xl"></div>
        </div>

        <div className="flex items-center gap-3 relative z-10">
          <div className="flex items-center justify-center size-10 rounded bg-white/10 text-white">
            <img src="/icone.png" alt="IPAAGS Digital" className="h-8 w-8 object-contain" />
          </div>
          <span className="text-2xl font-bold tracking-tight">IPAAGS Digital</span>
        </div>

        <div className="relative z-10 max-w-md">
          <h1 className="text-5xl font-bold leading-tight mb-6">
            Cultura Digital
          </h1>
          <p className="text-lg text-white/80 font-light leading-relaxed">
            Conectando ideias, criando futuros.
          </p>
        </div>

        <div className="text-sm text-white/40 relative z-10">
          © 2026 IPAAGS Digital. Todos os direitos reservados.<br/>
        </div>
      </div>

      <div className="w-full lg:w-1/2 bg-slate-50 lg:bg-white flex flex-col justify-center items-center p-8 sm:p-12 relative">
        <div className="w-full max-w-sm space-y-8">
          <div className="lg:hidden text-center">
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className="flex items-center justify-center size-8 rounded bg-deep-blue text-white">
                <img src="/icone.png" alt="IPAAGS Digital" className="h-6 w-6 object-contain" />
              </div>
              <span className="text-deep-blue text-xl font-bold tracking-tight">
                IPAAGS Digital
              </span>
            </div>
            <h1 className="text-3xl font-bold text-deep-blue">Cultura Digital</h1>
            <p className="text-sm text-slate-500 mt-1">Conectando ideias, criando futuros.</p>
          </div>

          <div className="hidden lg:flex items-center gap-2 mb-8">
            <div className="flex items-center justify-center size-8 rounded bg-deep-blue text-white">
              <img src="/icone.png" alt="IPAAGS Digital" className="h-6 w-6 object-contain" />
            </div>
            <span className="text-deep-blue text-xl font-bold tracking-tight">IPAAGS Digital</span>
          </div>
          {children}
        </div>

        <div className="lg:hidden text-center text-xs text-slate-400 absolute bottom-6 left-0 right-0">
          © 2026 IPAAGS Digital. Todos os direitos reservados.
        </div>
      </div>
    </div>
  );
}