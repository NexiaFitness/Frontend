/**
 * AppointmentPageFrame.tsx — Cabecera de Nueva y Editar cita, y la pregunta antes de salir.
 * Contexto: las dos pantallas tienen el mismo marco, también mientras cargan o si fallan.
 * Notas de mantenimiento: si hay algo escrito lo sabe el formulario; llega con useAppointmentExit.
 * @author Frontend Team
 * @since 9.2.0
 */

import React from "react";
import { PageTitle } from "@/components/dashboard/shared";
import { DiscardUnsavedChangesModal } from "@/components/ui/modals";
import { PlatformHeaderBackButton } from "@/components/ui/surface/PlatformHeaderBackButton";
import { PLATFORM_PAGE_HEADER, PLATFORM_PAGE_TITLE_WRAP } from "@/components/ui/surface/platformPremiumPresentation";
import type { AppointmentExit } from "@/hooks/trainer/useAppointmentExit";
import { APPOINTMENT_PAGE } from "./appointmentFormPresentation";

interface AppointmentPageFrameProps {
    title: string;
    subtitle?: string;
    exit: AppointmentExit;
    children: React.ReactNode;
}

export const AppointmentPageFrame: React.FC<AppointmentPageFrameProps> = ({ title, subtitle, exit, children }) => (
    <div className={APPOINTMENT_PAGE}>
        <div className={PLATFORM_PAGE_HEADER}>
            <PageTitle title={title} subtitle={subtitle} className={PLATFORM_PAGE_TITLE_WRAP} />
            <PlatformHeaderBackButton onClick={exit.askToLeave} label="Volver al calendario" />
        </div>
        {children}
        <DiscardUnsavedChangesModal isOpen={exit.isAsking} onConfirm={exit.leave} onCancel={exit.stay} />
    </div>
);
