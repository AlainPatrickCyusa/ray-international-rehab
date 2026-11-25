import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

// Reload once when a page file fails to load after an update (stale cached version).
if (typeof window !== "undefined") {
  window.addEventListener("vite:preloadError", () => {
    if (sessionStorage.getItem("reloaded-after-chunk-error")) return;
    sessionStorage.setItem("reloaded-after-chunk-error", "1");
    window.location.reload();
  });
  window.addEventListener("load", () => setTimeout(() => sessionStorage.removeItem("reloaded-after-chunk-error"), 5000));
}

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
  });

  return router;
};
