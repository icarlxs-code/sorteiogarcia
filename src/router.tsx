import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    basepath: import.meta.env.BASE_URL,
    // No build estático (GitHub Pages) o script de restauração de rolagem ficaria
    // gravado na página base e quebraria a hidratação; lá ele fica desligado.
    scrollRestoration: import.meta.env.VITE_STATIC_SPA !== "1",
    defaultPreloadStaleTime: 0,
  });

  return router;
};
