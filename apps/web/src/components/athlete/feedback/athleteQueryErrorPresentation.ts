/**
 * athleteQueryErrorPresentation.ts — Copy de fallos de carga del portal atleta.
 * Contexto: las pantallas de error de página usan ScreenStateCard; los avisos
 * inline siguen en Alert. Un solo sitio para no duplicar títulos entre vistas.
 * Contratos: DESIGN_PREMIUM.md §5.2, 05_ACTION_HIERARCHY.md, agent.md §11.
 *
 * @author Frontend Team
 * @since v10.4.1
 */

export const ATHLETE_QUERY_ERROR_RETRY = "Reintentar";
export const ATHLETE_QUERY_ERROR_BACK = "Volver";

export const ATHLETE_QUERY_ERROR_COPY = {
    dashboard: {
        title: "No pudimos cargar tu entrenamiento",
        body: "Comprueba tu conexión e inténtalo de nuevo.",
    },
    sessions: {
        title: "Error al cargar sesiones",
        body: "Inténtalo de nuevo más tarde.",
    },
    plan: {
        title: "No pudimos cargar tu plan",
        body: "Inténtalo de nuevo más tarde.",
    },
    progress: {
        title: "No pudimos cargar tu progreso",
        body: "Comprueba tu conexión e inténtalo de nuevo.",
    },
    exercise: {
        title: "No pudimos cargar este ejercicio",
        body: "Comprueba tu conexión e inténtalo de nuevo.",
    },
    agendaProfile: {
        title: "No pudimos cargar tu perfil",
        body: "Comprueba tu conexión e inténtalo de nuevo.",
    },
    agenda: {
        title: "No pudimos cargar tu agenda",
        body: "Comprueba tu conexión e inténtalo de nuevo.",
    },
    previewLoad: {
        title: "No pudimos cargar esta sesión",
        body: "Comprueba tu conexión e inténtalo de nuevo.",
    },
    previewMissing: {
        title: "Sesión no encontrada",
        body: "Vuelve a la lista e inténtalo de nuevo.",
    },
    summary: {
        title: "No pudimos cargar el resumen",
        body: "Comprueba tu conexión e inténtalo de nuevo.",
    },
    sessionsCta: "Mis sesiones",
    progressBack: "Volver a progreso",
    runBack: "Volver a la sesión",
} as const;
