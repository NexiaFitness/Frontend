const INVALID_REASON_MESSAGES: Record<string, string> = {
    invalid: "Este enlace de invitación no es válido.",
    expired: "Esta invitación ha caducado. Pide que te envíen otra.",
    cancelled: "Esta invitación fue cancelada.",
    already_accepted: "Esta invitación ya fue aceptada. Puedes iniciar sesión.",
};

export function organizationInvitationInvalidMessage(reason?: string | null): string {
    if (!reason) return INVALID_REASON_MESSAGES.invalid;
    return INVALID_REASON_MESSAGES[reason] ?? INVALID_REASON_MESSAGES.invalid;
}
