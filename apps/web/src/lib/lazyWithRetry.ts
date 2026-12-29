/**
 * lazyWithRetry.ts — Carga diferida con recuperación ante chunks obsoletos.
 * Contexto: las rutas de App.tsx y las pestañas pesadas (Progreso, gráficos de
 * Planificación) se cargan con import() dinámico. Tras un despliegue, una pestaña
 * abierta pide archivos con hash que ya no existen y hay que recargar una vez.
 * Colabora con App.tsx, ClientDetail, ClientPlanningTab, AdminSupervisedClientPage,
 * main.tsx (registerPreloadErrorRecovery) y ErrorBoundary (aviso si no se recarga).
 * Notas de mantenimiento: la recarga es una petición, no un hecho. Si la página
 * sigue abierta (p. ej. el usuario cancela el aviso de cambios sin guardar), el
 * error original llega al ErrorBoundary; no se deja una promesa colgada. En el
 * build, Vite dispara vite:preloadError en cualquier import() fallido, también
 * en la precarga del menú: el listener no recarga ni cancela el evento, para que
 * Vite relance el error y decida quien llamó. Sin red no se recarga. La ventana
 * anti-bucle usa sessionStorage; si no hay storage, no se recarga.
 * @author Frontend Team
 * @since v5.x
 */

import { lazy, type ComponentType, type LazyExoticComponent } from "react";

export const STALE_CHUNK_RELOAD_KEY = "nexia:stale-chunk-reload-at";
export const STALE_CHUNK_RELOAD_WINDOW_MS = 30_000;
/** Espera a que la recarga se lleve la página; si sigue aquí, se muestra el aviso. */
export const STALE_CHUNK_RELOAD_SETTLE_MS = 2_500;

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
  /** Ms de espera tras pedir la recarga. Solo se inyecta en tests. */
  settleMs?: number;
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
 * Espera a que la recarga descargue la página. Si el documento sigue vivo
 * (recarga cancelada o que no llegó a irse), resuelve para mostrar el aviso.
 */
export function waitForStaleChunkReloadToSettle(
  settleMs: number = STALE_CHUNK_RELOAD_SETTLE_MS,
): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") {
      resolve();
      return;
    }
    let settled = false;
    const finish = (): void => {
      if (settled) {
        return;
      }
      settled = true;
      window.removeEventListener("pagehide", onPageHide);
      resolve();
    };
    const onPageHide = (): void => {
      settled = true;
      window.removeEventListener("pagehide", onPageHide);
    };
    window.addEventListener("pagehide", onPageHide);
    window.setTimeout(finish, settleMs);
  });
}

/**
 * Escucha vite:preloadError. No recarga ni cancela el evento: en el build ese
 * aviso también sale si falla la precarga del menú, y cancelarlo haría que el
 * import() se resolviera vacío. Vite relanza el error; recarga quien pidió el
 * chunk de verdad (lazyWithRetry). Devuelve la función que desregistra.
 */
export function registerPreloadErrorRecovery(options: StaleChunkReloadOptions = {}): () => void {
  const handler = (event: Event): void => {
    options.onFallback?.(event);
  };
  window.addEventListener("vite:preloadError", handler);
  return (): void => window.removeEventListener("vite:preloadError", handler);
}

/**
 * Equivalente a React.lazy que, ante un chunk obsoleto, recarga la página una sola vez.
 * Si la recarga no se lleva la página, o no se puede recargar, el error original
 * llega al ErrorBoundary. (El nombre conserva "Retry" por historial.)
 */
export function lazyWithRetry<P extends object, T extends ComponentType<P>>(
  factory: () => Promise<{ default: T }>,
  options: StaleChunkReloadOptions = {},
): LazyExoticComponent<T> {
  return lazy(async (): Promise<{ default: T }> => {
    try {
      return await factory();
    } catch (error) {
      if (isChunkLoadError(error) && reloadOnceForStaleChunk(options)) {
        await waitForStaleChunkReloadToSettle(options.settleMs);
      }
      throw error;
    }
  });
}
