import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  ScriptOnce,
  type ErrorRouteComponent,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { AuroraBackground } from "@/components/AuroraBackground";
import { SplashScreen } from "@/components/SplashScreen";
import { AppHeader } from "@/components/AppHeader";

function NotFoundComponent() {
  return (
    <div className="flex min-h-dvh items-center justify-center px-4">
      <div className="glass max-w-md rounded-3xl p-10 text-center">
        <h1 className="text-7xl font-bold text-gradient-primary">404</h1>
        <h2 className="mt-4 text-xl font-semibold">Página não encontrada</h2>
        <p className="mt-2 text-sm text-muted-foreground">A página que você procura não existe.</p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center justify-center rounded-xl gradient-primary px-5 py-2.5 text-sm font-medium text-primary-foreground"
        >
          Voltar ao início
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);
  return (
    <div className="flex min-h-dvh items-center justify-center px-4">
      <div className="glass max-w-md rounded-3xl p-10 text-center">
        <h1 className="text-xl font-semibold">Algo deu errado</h1>
        <p className="mt-2 text-sm text-muted-foreground">Tente novamente ou volte ao início.</p>
        <div className="mt-6 flex justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="rounded-xl gradient-primary px-5 py-2.5 text-sm font-medium text-primary-foreground"
          >
            Tentar novamente
          </button>
          <a href="/" className="rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 text-sm">
            Início
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "Sorteio Garcia" },
      { name: "description", content: "Plataforma de sorteios da Garcia Hortifruti." },
      { name: "theme-color", content: "#0A0A0A" },
      { property: "og:title", content: "Sorteio Garcia" },
      { name: "twitter:title", content: "Sorteio Garcia" },
      { property: "og:description", content: "Plataforma de sorteios da Garcia Hortifruti." },
      { name: "twitter:description", content: "Plataforma de sorteios da Garcia Hortifruti." },
      {
        property: "og:image",
        content:
          "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/d9b5e9e0-5b24-4ef5-a9b4-3f8379045366/id-preview-dd778372--ffd49408-47b1-4bcb-8939-c4f374d51d44.lovable.app-1780338077638.png",
      },
      {
        name: "twitter:image",
        content:
          "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/d9b5e9e0-5b24-4ef5-a9b4-3f8379045366/id-preview-dd778372--ffd49408-47b1-4bcb-8939-c4f374d51d44.lovable.app-1780338077638.png",
      },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:type", content: "website" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: `${import.meta.env.BASE_URL}favicon.ico`, sizes: "any" },
      { rel: "apple-touch-icon", href: `${import.meta.env.BASE_URL}apple-touch-icon.png` },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent as ErrorRouteComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className="dark" suppressHydrationWarning>
      <head>
        <HeadContent />
        {/* Esconde a abertura antes da primeira pintura se ela já foi vista nesta sessão. */}
        <ScriptOnce>
          {`try{if(sessionStorage.getItem("garcia_splash_seen")==="1")document.documentElement.dataset.splashSeen="1"}catch(e){}`}
        </ScriptOnce>
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

// No build estático (GitHub Pages) a página base é a mesma para todas as rotas;
// o conteúdo da rota só é desenhado depois de montar no navegador, para a
// hidratação bater com o HTML gerado.
const STATIC_SPA = import.meta.env.VITE_STATIC_SPA === "1";

function RouteOutlet() {
  const [ready, setReady] = useState(!STATIC_SPA);
  useEffect(() => setReady(true), []);
  return ready ? <Outlet /> : null;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <SplashScreen />
      <AuroraBackground />
      <div className="relative min-h-dvh">
        <AppHeader />
        <main className="relative">
          <RouteOutlet />
        </main>
      </div>
    </QueryClientProvider>
  );
}
