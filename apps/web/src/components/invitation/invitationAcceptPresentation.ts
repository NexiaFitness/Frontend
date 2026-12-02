/**
 * invitationAcceptPresentation.ts — Copy y formato de la invitación de atleta.
 * Contexto: la misma página sirve un alta con entrenador y un alta de centro sin él.
 * Notas: el título no puede caer en «tu entrenador» cuando trainer_name viene vacío.
 * @author Frontend Team
 * @since v1.0.0
 */

export type InvitationInvalidReason =
    | "invalid"
    | "expired"
    | "cancelled"
    | "already_accepted"
    | string;

const INVALID_REASON_MESSAGES: Record<string, string> = {
    invalid: "Este enlace de invitación no es válido.",
    expired: "Esta invitación ha expirado. Pide a tu entrenador que te reenvíe una nueva.",
    cancelled: "Esta invitación fue cancelada por el entrenador.",
    already_accepted: "Esta invitación ya fue aceptada. Puedes iniciar sesión con tu cuenta.",
};

export function getInvitationInvalidMessage(reason?: InvitationInvalidReason | null): string {
    if (!reason) return INVALID_REASON_MESSAGES.invalid;
    return INVALID_REASON_MESSAGES[reason] ?? INVALID_REASON_MESSAGES.invalid;
}

export function formatInvitationExpiry(expiresAt?: string | null): string | null {
    if (!expiresAt) return null;
    const date = new Date(expiresAt);
    if (Number.isNaN(date.getTime())) return null;
    return date.toLocaleDateString("es-ES", {
        day: "numeric",
        month: "long",
        year: "numeric",
    });
}

export function athleteInvitationHasTrainer(trainerName?: string | null): boolean {
    return Boolean(trainerName?.trim());
}

export function getAthleteInvitationHeading(trainerName?: string | null): string {
    const name = trainerName?.trim();
    if (name) return `Te invita ${name}`;
    return "Te invita tu centro";
}

export function getAthleteInvitationSubtitle(trainerName?: string | null): string {
    if (athleteInvitationHasTrainer(trainerName)) {
        return "Crea tu cuenta de atleta en NEXIA para vincularte con tu entrenador.";
    }
    return "Crea tu cuenta de atleta en NEXIA. Entrarás en el centro sin entrenador asignado.";
}

/** Cuenta creada en un accept fallido: invitación sigue pending y user_exists=true. */
export function getInvitationResumeLoginMessage(email: string): string {
    return (
        `Ya hay una cuenta con ${email}, pero la invitación no se completó. ` +
        "Inicia sesión con la contraseña que elegiste y vuelve a pulsar «Aceptar invitación»."
    );
}
