/**
 * errorMessage.ts — Util para extraer mensaje de error de RTK Query (queries y mutaciones)
 *
 * Contexto: FetchBaseQueryError usa { status, data?: body JSON }. FastAPI suele devolver
 * { detail: string } o { detail: Array<{ loc, msg, type }> } en 422. Nunca usar String(data)
 * sobre un objeto: produce "[object Object]" en pantalla.
 *
 * @author NEXIA Frontend Team
 * @since v1.0.0
 * @updated 2026-09 — mensajes HTTP/Starlette en español; 405 despliegue API desincronizado
 * @updated 2026-10 — mensajes de autenticación del backend (login, bloqueo, OTP, contraseña) en español
 * Notas de mantenimiento: el backend devuelve `detail` en inglés; todo texto que llegue a la UI
 * debe traducirse aquí (única capa de localización). El login mantiene un mensaje genérico a
 * propósito: no revela si falla el email o la contraseña (evita enumeración de cuentas).
 */

import { hadRecentRefreshNetworkFailure } from "../config/apiTelemetry";

const FALLBACK = "Ha ocurrido un error. Inténtalo de nuevo.";

const REFRESH_NETWORK_401_ES =
    "Sin conexión estable. No pudimos renovar tu sesión; inténtalo de nuevo cuando tengas red.";

const SESSION_AUTH_401_ES =
    "Tu sesión ha expirado o no tienes permiso. Vuelve a iniciar sesión.";

const AUTH_INVALID_CREDENTIALS_ES = "Correo o contraseña incorrectos";

const EMAIL_DELIVERY_FAILED_ES =
    "No hemos podido enviar el email. Inténtalo de nuevo en unos minutos.";

const GENERIC_SERVER_ERROR_EN = "internal server error";

const SESSION_NOT_DELETABLE_ES =
    "No se puede eliminar una sesión que ya fue ejecutada, completada o archivada";

const API_DEPLOYMENT_MISMATCH_405 =
    "El servidor no admite crear o guardar bloques con esta versión de la app. " +
    "La API desplegada está desactualizada respecto al frontend: despliega la última versión " +
    "del backend (endpoints de periodización F2) e inténtalo de nuevo.";

/** Mensajes genéricos del backend / Starlette en inglés → español para la UI. */
function localizeHttpDetail(detail: string, status?: number): string {
    const normalized = detail.trim().toLowerCase();

    if (normalized === GENERIC_SERVER_ERROR_EN) {
        return (
            "Ha ocurrido un error inesperado en el servidor. " +
            "Inténtalo de nuevo en unos instantes."
        );
    }

    if (normalized === "method not allowed" || status === 405) {
        return API_DEPLOYMENT_MISMATCH_405;
    }

    if (
        normalized === "not authenticated" ||
        normalized === "not authorized" ||
        normalized === "could not validate credentials"
    ) {
        return SESSION_AUTH_401_ES;
    }

    if (normalized === "incorrect email or password") {
        return AUTH_INVALID_CREDENTIALS_ES;
    }

    if (normalized.startsWith("account temporarily locked")) {
        return "Cuenta bloqueada temporalmente por demasiados intentos. Inténtalo de nuevo más tarde.";
    }

    if (normalized === "account is deactivated") {
        return "Esta cuenta está desactivada. Contacta con tu entrenador o con soporte.";
    }

    if (normalized === "complete profile required") {
        return "Completa tu perfil profesional para gestionar clientes y entrenamientos.";
    }

    if (normalized === "email already registered") {
        return "Este email ya está registrado.";
    }

    if (normalized === "current password is incorrect") {
        return "La contraseña actual no es correcta.";
    }

    if (normalized === "invalid otp code") {
        return "El código no es correcto. Revisa el código e inténtalo de nuevo.";
    }

    if (normalized === "otp expired" || normalized === "no otp pending") {
        return "El código ha caducado o no existe. Solicita uno nuevo.";
    }

    if (
        normalized.includes("week ordinal 1 not found in this block") ||
        normalized.includes("week ordinal 1 not found")
    ) {
        return (
            "Falta la semana tipo (semana 1) en este bloque. Abre «Gestionar semanas», " +
            "restablece la semana tipo desde una semana existente o reinicia la estructura, e inténtalo de nuevo."
        );
    }

    if (normalized.includes("template week must be ordinal 1")) {
        return "La semana tipo debe ser la semana 1 del bloque.";
    }

    if (normalized.includes("invalid movement pattern")) {
        return "Uno o más patrones de movimiento no son válidos. Recarga el catálogo e inténtalo de nuevo.";
    }

    if (normalized === "invalid or expired refresh token") {
        return SESSION_AUTH_401_ES;
    }

    if (normalized === "forbidden") {
        return "No tienes permiso para realizar esta acción.";
    }

    if (
        normalized.includes("no se puede eliminar una sesion que ya") ||
        normalized.includes("no se puede eliminar una sesión que ya")
    ) {
        return SESSION_NOT_DELETABLE_ES;
    }

    if (normalized === "not found") {
        return (
            "No se encontró el recurso solicitado. Si usas la app en producción, " +
            "puede que el servidor aún no tenga desplegada la última versión de la API."
        );
    }

    if (normalized === "injury not found") {
        return "No se encontró la lesión.";
    }

    if (
        normalized.includes("block_exercise_id does not belong") ||
        normalized.includes("session_exercise_id does not belong") ||
        normalized.includes("session_block_id does not belong") ||
        normalized.includes("group_id does not belong") ||
        normalized.includes("session_block_id does not match group_id")
    ) {
        return (
            "No se pudo guardar esta serie: la referencia del ejercicio no pertenece " +
            "a esta sesión. Recarga e inténtalo de nuevo."
        );
    }

    if (normalized === "athletes cannot change the axial load cap") {
        return "El atleta no puede cambiar el tope de carga axial.";
    }

    if (
        normalized === "invalid or expired token" ||
        normalized === "invalid or expired reset token" ||
        normalized === "invalid token scope" ||
        normalized === "invalid token payload" ||
        normalized === "invalid token or user"
    ) {
        return (
            "El enlace de recuperación no es válido o ha caducado. " +
            "Solicita uno nuevo para continuar."
        );
    }

    return detail;
}

function extractStructuredDetailMessage(detail: unknown): string | null {
    if (detail == null || typeof detail !== "object" || Array.isArray(detail)) {
        return null;
    }
    const record = detail as Record<string, unknown>;
    if (record.code === "email_delivery_failed") {
        return EMAIL_DELIVERY_FAILED_ES;
    }
    if (typeof record.message === "string" && record.message.trim()) {
        return localizeHttpDetail(record.message, 503);
    }
    return null;
}

/** Normaliza `detail` de respuestas FastAPI a texto único para la UI. */
function formatHttpDetail(detail: unknown, status?: number): string | null {
    if (detail == null) return null;
    if (typeof detail === "string") return localizeHttpDetail(detail, status);
    const structured = extractStructuredDetailMessage(detail);
    if (structured) return structured;
    if (Array.isArray(detail)) {
        const parts = detail.map((item) => {
            if (item && typeof item === "object" && "msg" in item) {
                const rec = item as { msg?: unknown; loc?: unknown };
                const msg = typeof rec.msg === "string" ? rec.msg : String(rec.msg ?? "");
                if (Array.isArray(rec.loc) && rec.loc.length > 0) {
                    const path = rec.loc.map(String).filter(Boolean).join(".");
                    return path ? `${path}: ${msg}` : msg;
                }
                return msg;
            }
            if (typeof item === "string") return item;
            try {
                return JSON.stringify(item);
            } catch {
                return FALLBACK;
            }
        });
        const joined = parts.filter(Boolean).join("; ");
        return joined || null;
    }
    if (typeof detail === "number" || typeof detail === "boolean") {
        return String(detail);
    }
    if (typeof detail === "object") {
        try {
            return JSON.stringify(detail);
        } catch {
            return null;
        }
    }
    return String(detail);
}

function resolveHttpStatus(error: object): number | undefined {
    if (!("status" in error)) return undefined;
    const st = (error as { status?: unknown }).status;
    return typeof st === "number" ? st : undefined;
}

/**
 * Mensaje legible desde el error devuelto por RTK Query (mutación o query).
 */
export function isCompleteProfileRequired(error: unknown): boolean {
    if (typeof error !== "object" || error == null || !("data" in error)) return false;
    const data = (error as { data?: unknown }).data;
    if (typeof data !== "object" || data == null || !("detail" in data)) return false;
    const detail = (data as { detail?: unknown }).detail;
    return typeof detail === "string" && detail.trim().toLowerCase() === "complete profile required";
}

export function getMutationErrorMessage(error: unknown): string {
    if (error == null) return FALLBACK;
    if (typeof error === "string") return localizeHttpDetail(error);

    if (typeof error === "object" && error !== null) {
        const status = resolveHttpStatus(error);

        if (status === 401 && hadRecentRefreshNetworkFailure()) {
            return REFRESH_NETWORK_401_ES;
        }

        if (status === 405) {
            return API_DEPLOYMENT_MISMATCH_405;
        }

        if ("data" in error) {
            const data = (error as { data?: unknown }).data;
            if (typeof data === "string") {
                return localizeHttpDetail(data, status);
            }
            if (data != null && typeof data === "object") {
                const d = data as Record<string, unknown>;
                if ("detail" in d) {
                    const line = formatHttpDetail(d.detail, status);
                    if (line) return line;
                }
                if ("message" in d && typeof d.message === "string") {
                    return localizeHttpDetail(d.message, status);
                }
            }
        }

        if (status === 404) {
            return (
                "No se encontró el recurso. Si usas la app en producción, puede que el servidor " +
                "aún no tenga desplegada la última versión de la API."
            );
        }
        if (typeof status === "number" && status >= 500) {
            return (
                "No se pudo completar la operación por un error del servidor. " +
                "Inténtalo de nuevo en unos instantes."
            );
        }
        if (typeof status === "number" && status === 401) {
            if (hadRecentRefreshNetworkFailure()) {
                return REFRESH_NETWORK_401_ES;
            }
            return SESSION_AUTH_401_ES;
        }
        if (typeof status === "number" && status === 403) {
            return "No tienes permiso para realizar esta acción.";
        }
        if (typeof status === "number" && status >= 400) {
            return `No se pudo completar la operación (código ${status}).`;
        }
    }

    return FALLBACK;
}
