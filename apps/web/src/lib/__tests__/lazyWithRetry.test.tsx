/**
 * lazyWithRetry.test.tsx — Tests de la recuperación ante chunks obsoletos.
 * Contexto: cubre lib/lazyWithRetry.ts: detección del error, recarga única con protección
 * anti-bucle, vite:preloadError (también el camino de Vite en el build) y Suspense.
 * Notas de mantenimiento: la recarga se inyecta con un spy (jsdom no implementa
 * location.reload). settleMs corto evita esperar la ventana real de 2,5 s.
 * @author Frontend Team
 * @since v5.x
 */

import { Component, Suspense, createElement, type ReactNode } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  STALE_CHUNK_RELOAD_KEY,
  STALE_CHUNK_RELOAD_WINDOW_MS,
  isChunkLoadError,
  lazyWithRetry,
  registerPreloadErrorRecovery,
  reloadOnceForStaleChunk,
} from "../lazyWithRetry";

const CHUNK_MESSAGE = "Failed to fetch dynamically imported module: https://x/assets/Page-abc.js";
const SETTLE_MS = 400;

class TestBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render(): ReactNode {
    return this.state.hasError ? createElement("p", null, "boundary-error") : this.props.children;
  }
}

/** Replica el helper de Vite 7: si nadie cancela, relanza; si se cancela, el import queda vacío. */
async function importLikeViteBuild(load: () => Promise<unknown>): Promise<unknown> {
  try {
    return await load();
  } catch (reason) {
    const event = new Event("vite:preloadError", { cancelable: true });
    (event as Event & { payload?: unknown }).payload = reason;
    window.dispatchEvent(event);
    if (!event.defaultPrevented) {
      throw reason;
    }
    return undefined;
  }
}

beforeEach(() => {
  window.sessionStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("isChunkLoadError", () => {
  it("reconoce los mensajes de Chromium, Firefox y Safari", () => {
    expect(isChunkLoadError(new Error(CHUNK_MESSAGE))).toBe(true);
    expect(isChunkLoadError(new Error("error loading dynamically imported module: x"))).toBe(true);
    expect(isChunkLoadError(new Error("Importing a module script failed."))).toBe(true);
    expect(isChunkLoadError(new Error("Unable to preload CSS for /assets/x.css"))).toBe(true);
  });

  it("reconoce ChunkLoadError por nombre", () => {
    const error = new Error("cualquier texto");
    error.name = "ChunkLoadError";
    expect(isChunkLoadError(error)).toBe(true);
  });

  it("descarta errores que no son de carga de chunks", () => {
    expect(isChunkLoadError(new Error("Cannot read properties of undefined"))).toBe(false);
    expect(isChunkLoadError("Failed to fetch dynamically imported module")).toBe(false);
    expect(isChunkLoadError(null)).toBe(false);
  });
});

describe("reloadOnceForStaleChunk", () => {
  it("recarga y registra la marca cuando no hay recarga previa", () => {
    const reload = vi.fn();
    expect(reloadOnceForStaleChunk({ now: 1_000, reload })).toBe(true);
    expect(reload).toHaveBeenCalledTimes(1);
    expect(window.sessionStorage.getItem(STALE_CHUNK_RELOAD_KEY)).toBe("1000");
  });

  it("no vuelve a recargar dentro de la ventana anti-bucle", () => {
    const reload = vi.fn();
    reloadOnceForStaleChunk({ now: 1_000, reload });
    expect(reloadOnceForStaleChunk({ now: 1_000 + STALE_CHUNK_RELOAD_WINDOW_MS - 1, reload })).toBe(false);
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("permite recargar de nuevo cuando la ventana ha pasado", () => {
    const reload = vi.fn();
    reloadOnceForStaleChunk({ now: 1_000, reload });
    expect(reloadOnceForStaleChunk({ now: 1_000 + STALE_CHUNK_RELOAD_WINDOW_MS, reload })).toBe(true);
    expect(reload).toHaveBeenCalledTimes(2);
  });

  it("no recarga si sessionStorage no esta disponible", () => {
    const reload = vi.fn();
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("storage bloqueado");
    });
    expect(reloadOnceForStaleChunk({ now: 1_000, reload })).toBe(false);
    expect(reload).not.toHaveBeenCalled();
  });

  it("no recarga ni marca sessionStorage si no hay red", () => {
    const reload = vi.fn();
    expect(
      reloadOnceForStaleChunk({ now: 1_000, reload, isOnline: () => false }),
    ).toBe(false);
    expect(reload).not.toHaveBeenCalled();
    expect(window.sessionStorage.getItem(STALE_CHUNK_RELOAD_KEY)).toBeNull();
  });
});

describe("registerPreloadErrorRecovery", () => {
  it("no recarga ni cancela vite:preloadError: Vite debe relanzar el error", () => {
    const reload = vi.fn();
    const onFallback = vi.fn();
    const unregister = registerPreloadErrorRecovery({ reload, onFallback });

    const event = new Event("vite:preloadError", { cancelable: true });
    window.dispatchEvent(event);
    expect(reload).not.toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(false);
    expect(onFallback).toHaveBeenCalledTimes(1);

    unregister();
  });

  it("deja de escuchar al desregistrar", () => {
    const onFallback = vi.fn();
    registerPreloadErrorRecovery({ onFallback })();
    window.dispatchEvent(new Event("vite:preloadError", { cancelable: true }));
    expect(onFallback).not.toHaveBeenCalled();
  });

  it("ante vite:preloadError sin red tampoco recarga ni cancela", () => {
    const reload = vi.fn();
    const onFallback = vi.fn();
    const unregister = registerPreloadErrorRecovery({
      reload,
      onFallback,
      isOnline: () => false,
    });

    const event = new Event("vite:preloadError", { cancelable: true });
    window.dispatchEvent(event);
    expect(reload).not.toHaveBeenCalled();
    expect(event.defaultPrevented).toBe(false);
    expect(onFallback).toHaveBeenCalledTimes(1);

    unregister();
  });
});

describe("lazyWithRetry", () => {
  const renderLazy = (Lazy: ReturnType<typeof lazyWithRetry>): void => {
    render(
      createElement(
        TestBoundary,
        null,
        createElement(Suspense, { fallback: createElement("p", null, "cargando") }, createElement(Lazy)),
      ),
    );
  };

  it("renderiza el componente cuando el import funciona", async () => {
    const Lazy = lazyWithRetry(async () => ({ default: () => createElement("p", null, "ok") }));
    renderLazy(Lazy);
    expect(await screen.findByText("ok")).toBeInTheDocument();
  });

  it("recarga una vez y, si la pagina sigue, entrega el error original al boundary", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const reload = vi.fn();
    const Lazy = lazyWithRetry(() => Promise.reject(new Error(CHUNK_MESSAGE)), {
      reload,
      settleMs: SETTLE_MS,
    });
    renderLazy(Lazy);
    await waitFor(() => expect(reload).toHaveBeenCalledTimes(1));
    expect(screen.getByText("cargando")).toBeInTheDocument();
    expect(screen.queryByText("boundary-error")).not.toBeInTheDocument();
    expect(await screen.findByText("boundary-error")).toBeInTheDocument();
  });

  it("propaga al ErrorBoundary un chunk obsoleto si ya se recargo hace poco", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    window.sessionStorage.setItem(STALE_CHUNK_RELOAD_KEY, String(Date.now()));
    const reload = vi.fn();
    const Lazy = lazyWithRetry(() => Promise.reject(new Error(CHUNK_MESSAGE)), { reload });
    renderLazy(Lazy);
    expect(await screen.findByText("boundary-error")).toBeInTheDocument();
    expect(reload).not.toHaveBeenCalled();
  });

  it("propaga al ErrorBoundary los errores que no son de chunks sin recargar", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const reload = vi.fn();
    const Lazy = lazyWithRetry(() => Promise.reject(new Error("boom")), { reload });
    renderLazy(Lazy);
    expect(await screen.findByText("boundary-error")).toBeInTheDocument();
    expect(reload).not.toHaveBeenCalled();
  });

  it("no recarga un chunk que falla sin red y deja el error al boundary", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const reload = vi.fn();
    const Lazy = lazyWithRetry(() => Promise.reject(new Error(CHUNK_MESSAGE)), {
      reload,
      isOnline: () => false,
    });
    renderLazy(Lazy);
    expect(await screen.findByText("boundary-error")).toBeInTheDocument();
    expect(reload).not.toHaveBeenCalled();
    expect(screen.queryByText("cargando")).not.toBeInTheDocument();
  });

  it("con red, un chunk obsoleto sigue recargando una sola vez", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const reload = vi.fn();
    const Lazy = lazyWithRetry(() => Promise.reject(new Error(CHUNK_MESSAGE)), {
      reload,
      isOnline: () => true,
      settleMs: SETTLE_MS,
    });
    renderLazy(Lazy);
    await waitFor(() => expect(reload).toHaveBeenCalledTimes(1));
    expect(screen.getByText("cargando")).toBeInTheDocument();
  });

  it("en el build, vite:preloadError sin cancelar deja que lazyWithRetry recargue", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const reload = vi.fn();
    const unregister = registerPreloadErrorRecovery({ reload });
    const Lazy = lazyWithRetry(
      () =>
        importLikeViteBuild(() => Promise.reject(new Error(CHUNK_MESSAGE))) as Promise<{
          default: () => JSX.Element;
        }>,
      { reload, settleMs: SETTLE_MS },
    );
    renderLazy(Lazy);
    await waitFor(() => expect(reload).toHaveBeenCalledTimes(1));
    expect(await screen.findByText("boundary-error")).toBeInTheDocument();
    unregister();
  });
});
