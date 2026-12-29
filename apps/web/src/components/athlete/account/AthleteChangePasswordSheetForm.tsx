/**
 * AthleteChangePasswordSheetForm.tsx — Campos de contraseña (cuenta atleta y plataforma).
 * Contexto: BottomSheet atleta y NexiaPremiumModal de entrenador/admin.
 * Notas de mantenimiento: campos variant="premium"; el submit lo dispara el footer del contenedor.
 * @author Frontend Team
 * @since 2026-12-29
 */

import React from "react";
import { Input } from "@/components/ui/forms";
import { Alert, ServerErrorBanner } from "@/components/ui/feedback";
import type { useChangePasswordForm } from "@/hooks/account/useChangePasswordForm";
import { PASSWORD_REQUIREMENTS_HINT } from "@nexia/shared";

type ChangePasswordFormState = ReturnType<typeof useChangePasswordForm>;

export interface AthleteChangePasswordSheetFormProps {
    form: ChangePasswordFormState;
    formId?: string;
}

export const AthleteChangePasswordSheetForm: React.FC<
    AthleteChangePasswordSheetFormProps
> = ({ form, formId = "athlete-change-password-form" }) => {
    const {
        formData,
        errors,
        serverError,
        successMessage,
        isLoading,
        handleSubmit,
        clearErrors,
        onFieldChange,
    } = form;

    return (
        <form id={formId} onSubmit={handleSubmit} className="space-y-4" noValidate>
            {successMessage ? <Alert variant="success" title={successMessage} /> : null}

            <ServerErrorBanner error={serverError} onDismiss={clearErrors} />

            <Input
                variant="premium"
                type="password"
                label="Contraseña actual"
                value={formData.currentPassword}
                onChange={onFieldChange("currentPassword")}
                error={errors.currentPassword}
                placeholder="Introduce tu contraseña actual"
                isRequired
                disabled={isLoading}
            />

            <Input
                variant="premium"
                type="password"
                label="Nueva contraseña"
                value={formData.newPassword}
                onChange={onFieldChange("newPassword")}
                error={errors.newPassword}
                placeholder={PASSWORD_REQUIREMENTS_HINT}
                isRequired
                disabled={isLoading}
            />

            <Input
                variant="premium"
                type="password"
                label="Confirmar nueva contraseña"
                value={formData.confirmPassword}
                onChange={onFieldChange("confirmPassword")}
                error={errors.confirmPassword}
                placeholder="Repite tu nueva contraseña"
                isRequired
                disabled={isLoading}
            />
        </form>
    );
};
