/**
 * Button.tsx — Botón reutilizable genérico para la UI web.
 *
 * Contexto:
 * - Forma parte de la librería de UI (ui-web).
 * - Ofrece variantes, tamaños y estado de loading accesible.
 * - Delegamos el texto en children para permitir personalización
 *   (ej. "Iniciando sesión...", "Cerrando sesión...", etc.).
 *
 * Notas de mantenimiento:
 * - isLoading: añade spinner y deshabilita el botón.
 * - Siempre renderiza children (con o sin loading).
 * - Si necesitas solo spinner visual, pasa children vacío.
 *
 * @author Frontend Team
 * @since v1.0.0
 * @updated v5.0.0 - Nexia Sparkle Flow: tokens, cn(), variantes default/destructive/ghost/link
 * @updated 2026-07 - Variante "ghost-primary" (auxiliar de marca: Volver, Editar perfil, Agendar cita).
 * @updated 2026-09 - Destructivas: solo receta glass (outline-destructive); `destructive`/`danger` son alias.
 * @see design/platform/05_ACTION_HIERARCHY.md — jerarquía primary / ghost-primary / outline-primary por zona.
 */

import React, { forwardRef } from "react";
import {
    buttonClass,
    NEXIA_BUTTON_PRIMARY_DISABLED,
    type ButtonSize,
    type ButtonVariant,
} from "./buttonPresentation";

export type { ButtonVariant, ButtonSize } from "./buttonPresentation";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    isLoading?: boolean;
}

export const Button = forwardRef<
    HTMLButtonElement,
    React.PropsWithChildren<ButtonProps>
>(
    (
        {
            children,
            variant = "primary",
            size = "sm",
            isLoading = false,
            className = "",
            disabled,
            ...props
        },
        ref
    ) => {
        const isDisabled = isLoading || disabled === true;

        return (
            <button
                ref={ref}
                className={buttonClass(
                    variant,
                    size,
                    isLoading && "disabled:opacity-100",
                    variant === "primary" && !isLoading && NEXIA_BUTTON_PRIMARY_DISABLED,
                    className
                )}
                disabled={isDisabled}
                {...props}
            >
                {isLoading && (
                    <span
                        className="inline-block size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                        aria-hidden="true"
                    />
                )}
                {children}
            </button>
        );
    }
);

Button.displayName = "Button";
