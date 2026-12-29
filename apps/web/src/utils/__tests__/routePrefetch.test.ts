/**
 * routePrefetch.test.ts — La precarga del menú no recarga ni avisa si el chunk falla.
 * Contexto: el sidebar llama prefetchRoute al hover. En el build, Vite dispara
 * vite:preloadError también en ese import() de fondo.
 * @author Frontend Team
 * @since v5.x
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../pages/clients/ClientList", () => {
  throw new Error("Failed to fetch dynamically imported module: https://x/assets/ClientList.js");
});

describe("prefetchRoute", () => {
  beforeEach(() => {
    vi.resetModules();
    window.sessionStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("si falla la precarga, no recarga la página", async () => {
    const reload = vi.fn();
    vi.stubGlobal("location", { ...window.location, reload });

    const { registerPreloadErrorRecovery } = await import("../../lib/lazyWithRetry");
    const { prefetchRoute } = await import("../routePrefetch");
    const unregister = registerPreloadErrorRecovery({ reload });

    prefetchRoute("/dashboard/clients");
    await vi.waitFor(() => {
      expect(reload).not.toHaveBeenCalled();
    });

    unregister();
  });
});
