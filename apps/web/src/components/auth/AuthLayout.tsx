/**
 * AuthLayout.tsx — Centra el formulario de autenticación dentro del área pública.
 * Contexto: PublicLayout pinta el fondo y deja espacio por debajo de la navbar.
 * Mantenimiento: Los márgenes automáticos ceden cuando el formulario necesita desplazarse.
 * @author Frontend Team
 * @since v4.5.0
 */

import React from "react";
import { cn } from "@/lib/utils";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import {
    AUTH_CARD,
    AUTH_LAYOUT_FORM_CENTER,
} from "./authFormPresentation";

interface AuthLayoutProps {
    children: React.ReactNode;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children }) => {
    return (
        <div className={AUTH_LAYOUT_FORM_CENTER}>
            <div className={cn("my-auto w-full max-w-[400px] p-6 lg:p-8", AUTH_CARD)}>
                <NexiaGlassAccentRim />
                {children}
            </div>
        </div>
    );
};
