/**
 * requestTimeout.ts — Timeout por defecto de las peticiones de baseApi.
 * Contexto: sin timeout, una peticion colgada dejaba pantallas (p. ej. registro del atleta) en carga
 * indefinida. El corte se devuelve como TIMEOUT_ERROR.
 * Notas de mantenimiento: el `timeout` de fetchBaseQuery (RTK 2.10) registra
 * `abort` sin el controlador y, al cambiar de empresa, `resetApiState` aborta
 * las peticiones en curso y la consola recibe «Illegal invocation». El plazo se
 * arma aquí y la petición sale sin ese campo. Valor en API_CONFIG.TIMEOUT; un
 * endpoint puede fijar el suyo. Las subidas (cuerpo FormData) quedan fuera.
 * @author Claude Code (agente de depuracion)
 * @since 2026-10-13
 */

import type { FetchArgs } from "@reduxjs/toolkit/query";

import { API_CONFIG } from "../config/constants";

/** Mutaciones no idempotentes: sin timeout de cliente (evita reintento duplicado tras éxito lento). */
const NO_CLIENT_TIMEOUT_URL = [
    /\/replicate\b/i,
    /\/weekly-structure\/weeks\/\d+\/repeat\b/i,
    /\/sync-recurring\b/i,
    /\/period-blocks\b/i,
    /\/training-plans\/?(\?|$)/i,
    /\/training-sessions\/?(\?|$)/i,
];

const LONG_READ_TIMEOUT_MS = 60_000;

function requestUrl(args: string | FetchArgs): string {
    return typeof args === "string" ? args : args.url;
}

function requestMethod(args: string | FetchArgs): string {
    if (typeof args === "string") return "GET";
    return (args.method ?? "GET").toUpperCase();
}

export function resolveRequestTimeoutMs(
    args: string | FetchArgs,
    _endpointName?: string
): number | undefined {
    if (typeof args !== "string" && args.timeout !== undefined) {
        return args.timeout;
    }
    if (typeof FormData !== "undefined" && typeof args !== "string" && args.body instanceof FormData) {
        return undefined;
    }
    const url = requestUrl(args);
    const method = requestMethod(args);
    if (method !== "GET" && NO_CLIENT_TIMEOUT_URL.some((re) => re.test(url))) {
        return undefined;
    }
    if (method === "GET" && /reports|weekly-structure|training-plans/i.test(url)) {
        return LONG_READ_TIMEOUT_MS;
    }
    return API_CONFIG.TIMEOUT;
}

function withoutTimeout(args: string | FetchArgs): string | FetchArgs {
    if (typeof args === "string" || args.timeout === undefined) return args;
    const { timeout: _removed, ...rest } = args;
    return rest;
}

function isFetchError(result: unknown): result is { error: { status: "FETCH_ERROR"; error: string } } {
    if (typeof result !== "object" || result == null || !("error" in result)) return false;
    const error = result.error;
    return typeof error === "object"
        && error != null
        && "status" in error
        && error.status === "FETCH_ERROR"
        && "error" in error
        && typeof error.error === "string";
}

function follow(signal: AbortSignal, abort: () => void): () => void {
    if (signal.aborted) {
        abort();
        return () => {};
    }
    const onAbort = () => abort();
    signal.addEventListener("abort", onAbort);
    return () => signal.removeEventListener("abort", onAbort);
}

export async function runWithRequestTimeout<T>(
    args: string | FetchArgs,
    parent: AbortSignal,
    endpointName: string | undefined,
    run: (next: string | FetchArgs) => PromiseLike<T>,
): Promise<T> {
    const resolved = resolveRequestTimeoutMs(args, endpointName);
    const ms = resolved != null && resolved > 0 ? resolved : undefined;
    const stripped = withoutTimeout(args);
    if (ms === undefined) {
        return run(stripped);
    }

    const controller = new AbortController();
    let didTimeout = false;
    const timer = setTimeout(() => {
        didTimeout = true;
        controller.abort();
    }, ms);
    const own = typeof args === "string" ? undefined : args.signal;
    const stopParent = follow(parent, () => controller.abort());
    const stopOwn = own != null && own !== parent ? follow(own, () => controller.abort()) : () => {};
    const next: FetchArgs = typeof stripped === "string"
        ? { url: stripped, signal: controller.signal }
        : { ...stripped, signal: controller.signal };

    try {
        const result = await run(next);
        if (didTimeout && isFetchError(result)) {
            return { ...result, error: { status: "TIMEOUT_ERROR", error: result.error.error } };
        }
        return result;
    } finally {
        clearTimeout(timer);
        stopParent();
        stopOwn();
    }
}
