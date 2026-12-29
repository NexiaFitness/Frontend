/**
 * completedSessionPerformedOn.ts — «Hecha el…» solo si la sesión está completada.
 * Contexto: el servidor sella performed_on en la primera serie. Una sesión
 * planificada o empezada puede tener ese día sin haberse cerrado.
 * Notas de mantenimiento: la fecha distinta de session_date es la otra condición;
 * el formato (corto o largo) lo elige cada pantalla.
 * @author Frontend Team
 * @since v14.0.16
 */

export function completedSessionPerformedOn(session: {
    status: string;
    session_date: string | null;
    performed_on?: string | null;
}): string | null {
    if (session.status !== "completed") return null;
    if (!session.performed_on) return null;
    if (session.performed_on === session.session_date) return null;
    return session.performed_on;
}
