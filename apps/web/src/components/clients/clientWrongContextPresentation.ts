/**
 * clientWrongContextPresentation.ts — Cliente en otro espacio de trabajo.
 */

export const CLIENT_WRONG_CONTEXT_COPY = {
    title: "Este cliente está en otro espacio",
    bodyWithOptions:
        "Ahora mismo no puedes verlo con el espacio activo. Si tienes acceso en otro contexto, cámbialo y volvemos a esta ficha.",
    bodyNoOptions:
        "No tienes permiso para ver este cliente en el espacio actual, y no hay otro contexto tuyo donde puedas abrirlo.",
    switchAction: "Abrir en este espacio",
    loadingContexts: "Buscando espacios donde tengas acceso…",
} as const;