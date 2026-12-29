/**
 * routePrefetch.test.ts — La precarga del menú no recarga ni avisa si el chunk falla.
 * Contexto: el sidebar llama prefetchRoute al hover. En el build, Vite dispara
 * vite:preloadError también en ese import() de fondo.
 * @author Frontend Team
 * @since v5.x
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const clientListImport = vi.hoisted(() => {
  let rejectLoad: ((reason: Error) => void) | undefined;
  let loadPromise: Promise<never> | undefined;
  return {
    reset() {
      loadPromise = new Promise<never>((_resolve, reject) => {
        rejectLoad = reject;
      });
    },
    fail(error: Error) {
      if (!rejectLoad) {
        throw new Error("import not armed");
      }
      rejectLoad(error);
    },
    load() {
      if (!loadPromise) {
        throw new Error("import not armed");
      }
      return loadPromise;
    },
  };
});

vi.mock("../../pages/clients/ClientList", () => clientListImport.load());

describe("prefetchRoute", () => {
  beforeEach(() => {
    vi.resetModules();
    window.sessionStorage.clear();
    clientListImport.reset();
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
    expect(reload).not.toHaveBeenCalled();

    const chunkError = new Error(
      "Failed to fetch dynamically imported module: https://x/assets/ClientList.js",
    );
    const failed = clientListImport.load();
    clientListImport.fail(chunkError);
    await expect(failed).rejects.toBe(chunkError);

    expect(reload).not.toHaveBeenCalled();

    unregister();
  });
});
