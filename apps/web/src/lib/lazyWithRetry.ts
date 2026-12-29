/**
 * lazyWithRetry.ts — Carga diferida de rutas con recuperación ante chunks obsoletos.
 * Contexto: las rutas de App.tsx se cargan con import() dinámico. Tras un despliegue en Vercel,
 * una pestaña abierta con la versión anterior pide archivos con hash que ya no existen
 * (o que la PWA ya purgó) y el ErrorBoundary muestra el aviso de versión nueva. Este módulo
 * detecta ese caso concreto y recarga la página una sola vez para bajar la versión nueva.
 * Colabora con App.tsx (lazyWithRetry), main.tsx (registerPreloadErrorRecovery) y
 * components/errors/ErrorBoundary.tsx (fallback cuando la recarga no es posible).
 * Notas de mantenimiento: no se reintenta el import() en la misma página porque el navegador
 * cachea el fallo del módulo; la recuperación fiable tras un despliegue es recargar. Sin red
 * el mismo mensaje (`Failed to fetch dynamically imported module`) no es un chunk obsoleto:
 * recargar deja chrome-error y pierde lo que no estuviera persistido. En ese caso no se
 * recarga. React.lazy cachea el rechazo: si el fallo fue sin red, Reintentar o volver la
 * red recargan solo cuando ya hay conexión. La protección anti-bucle usa sessionStorage
 * con una ventana de tiempo; si sessionStorage no está disponible NO se recarga. Solo
 * aplica al navegador.
 * @author Frontend Team
 * @since v5.x
 */

import { lazy, type ComponentType, type LazyExoticComponent } from "react";

export const STALE_CHUNK_RELOAD_KEY = "nexia:stale-chunk-reload-at";
export const STALE_CHUNK_RELOAD_WINDOW_MS = 30_000;

const CHUNK_ERROR_PATTERNS: readonly RegExp[] = [
  /failed to fetch dynamically imported module/i,
  /error loading dynamically imported module/i,
  /importing a module script failed/i,
  /loading (css )?chunk [\w-]+ failed/i,
  /unable to preload css/i,
];

export interface StaleChunkReloadOptions {
  /** Marca de tiempo actual en ms. Solo se inyecta en tests. */
  now?: number;
  /** Acción de recarga. Por defecto window.location.reload(). Solo se inyecta en tests. */
  reload?: () => void;
  /** Cuando no se puede recargar (anti-bucle, sin storage o sin red). */
  onFallback?: (event: Event) => void;
  /** Estado de red. Por defecto navigator.onLine. Solo se inyecta en tests. */
  isOnline?: () => boolean;
}

/** Indica si el navegador declara no tener red. */
export function isBrowserOffline(isOnline?: () => boolean): boolean {
  if (isOnline) {
    return !isOnline();
  }
  return typeof navigator !== "undefined" && navigator.onLine === false;
}

/** Indica si el error corresponde a un fallo al descargar un chunk o módulo dinámico. */
export function isChunkLoadError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }
  if (error.name === "ChunkLoadError") {
    return true;
  }
  return CHUNK_ERROR_PATTERNS.some((pattern) => pattern.test(error.message));
}

/**
 * Recarga la página como máximo una vez por ventana de tiempo.
 * Devuelve true si disparó la recarga y false si no (offline, ya se recargó hace poco
 * o no hay storage).
 */
export function reloadOnceForStaleChunk(options: StaleChunkReloadOptions = {}): boolean {
  if (isBrowserOffline(options.isOnline)) {
    return false;
  }

  const now = options.now ?? Date.now();
  const reload = options.reload ?? ((): void => window.location.reload());

  try {
    const raw = window.sessionStorage.getItem(STALE_CHUNK_RELOAD_KEY);
    const lastReloadAt = raw === null ? Number.NaN : Number(raw);
    if (Number.isFinite(lastReloadAt) && now - lastReloadAt < STALE_CHUNK_RELOAD_WINDOW_MS) {
      return false;
    }
    window.sessionStorage.setItem(STALE_CHUNK_RELOAD_KEY, String(now));
  } catch {
    // Sin sessionStorage no se puede garantizar que no haya bucle: no recargar.
    return false;
  }

  reload();
  return true;
}

/**
 * Escucha el evento vite:preloadError (fallo al precargar un chunk) y recarga una vez.
 * Devuelve la función que desregistra el listener.
 */
export function registerPreloadErrorRecovery(options: StaleChunkReloadOptions = {}): () => void {
  const handler = (event: Event): void => {
    if (reloadOnceForStaleChunk(options)) {
      event.preventDefault();
      return;
    }
    options.onFallback?.(event);
  };
  window.addEventListener("vite:preloadError", handler);
  return (): void => window.removeEventListener("vite:preloadError", handler);
}

/**
 * Equivalente a React.lazy que, ante un chunk obsoleto, recarga la página una sola vez.
 * Si no hay red, o la recarga ya se hizo, el error llega al ErrorBoundary.
 * (El nombre conserva "Retry" por historial; con red la recuperación es recarga.)
 */
export function lazyWithRetry<T extends ComponentType>(
  factory: () => Promise<{ default: T }>,
  options: StaleChunkReloadOptions = {},
): LazyExoticComponent<T> {
  return lazy(async (): Promise<{ default: T }> => {
    try {
      return await factory();
    } catch (error) {
      if (isChunkLoadError(error) && reloadOnceForStaleChunk(options)) {
        // La página se está recargando: promesa pendiente para que Suspense mantenga su fallback.
        return new Promise<{ default: T }>(() => undefined);
      }
      throw error;
    }
  });
}
