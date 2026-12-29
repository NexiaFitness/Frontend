/**
 * AthleteProfileEditForm.tsx — Formulario editar perfil (cuenta atleta y plataforma).
 * Contexto: BottomSheet atleta y NexiaPremiumModal de entrenador/admin.
 * Notas de mantenimiento: campos variant="premium"; el submit lo dispara el footer del contenedor.
 * @author Frontend Team
 * @since 2026-12-29
 */

import React from "react";
import { Input } from "@/components/ui/forms";
import { Alert, ServerErrorBanner } from "@/components/ui/feedback";
import type { AccountProfileFormState } from "@/hooks/account/useAccountProfileUpdate";

export interface AthleteProfileEditFormProps {
    profile: AccountProfileFormState;
    formId?: string;
}

export const AthleteProfileEditForm: React.FC<AthleteProfileEditFormProps> = ({
    profile,
    formId = "athlete-profile-edit-form",
}) => {
    const {
        formData,
        errors,
        serverError,
        successMessage,
        isLoading,
        handleInputChange,
        handleSubmit,
        dismissServerError,
    } = profile;

    return (
        <form id={formId} onSubmit={handleSubmit} className="space-y-4" noValidate>
            {successMessage ? <Alert variant="success" title={successMessage} /> : null}

            <ServerErrorBanner error={serverError} onDismiss={dismissServerError} />

            <Input
                variant="premium"
                type="text"
                label="Nombre"
                value={formData.nombre || ""}
                onChange={handleInputChange("nombre")}
                error={errors.nombre}
                placeholder="Tu nombre"
                isRequired
                disabled={isLoading}
            />

            <Input
                variant="premium"
                type="text"
                label="Apellidos"
                value={formData.apellidos || ""}
                onChange={handleInputChange("apellidos")}
                error={errors.apellidos}
                placeholder="Tus apellidos"
                isRequired
                disabled={isLoading}
            />

            <Input
                variant="premium"
                type="email"
                label="Correo electrónico"
                value={formData.email || ""}
                onChange={handleInputChange("email")}
                error={errors.email}
                placeholder="Introduce tu correo"
                isRequired
                disabled={isLoading}
            />
        </form>
    );
};
