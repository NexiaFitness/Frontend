/**
 * AppointmentRow.tsx — Una cita: cuándo, qué es y qué le pasa.
 * Contexto: la comparten los modales de cambio de entrenador y la ficha de cliente de la empresa.
 * Notas de mantenimiento: solo pinta. Las acciones llegan hechas para que cada pantalla decida.
 * @author Frontend Team
 * @since 9.2.0
 */

import React from "react";
import type { FutureAppointment } from "@nexia/shared";
import { detailLabel, whenLabel } from "./appointmentHandoverCopy";
import {
    APPOINTMENT_ACTIONS,
    APPOINTMENT_CHANGE,
    APPOINTMENT_CLASH,
    APPOINTMENT_DETAIL,
    APPOINTMENT_ERROR,
    APPOINTMENT_ROW,
    APPOINTMENT_ROW_MAIN,
    APPOINTMENT_TEXT,
    APPOINTMENT_WHEN,
} from "./appointmentHandoverPresentation";

interface AppointmentRowProps {
    item: FutureAppointment;
    withName?: boolean;
    clash?: string | null;
    change?: string | null;
    error?: string | null;
    actions?: React.ReactNode;
    children?: React.ReactNode;
}

export const AppointmentRow: React.FC<AppointmentRowProps> = ({
    item,
    withName = false,
    clash = null,
    change = null,
    error = null,
    actions,
    children,
}) => (
    <li className={APPOINTMENT_ROW}>
        <div className={APPOINTMENT_ROW_MAIN}>
            <div className={APPOINTMENT_TEXT}>
                <p className={APPOINTMENT_WHEN}>{whenLabel(item)}</p>
                <p className={APPOINTMENT_DETAIL}>{detailLabel(item, withName)}</p>
                {change != null ? <p className={APPOINTMENT_CHANGE}>{change}</p> : null}
                {clash != null ? <p className={APPOINTMENT_CLASH}>{clash}</p> : null}
                {error != null ? (
                    <p role="alert" className={APPOINTMENT_ERROR}>
                        {error}
                    </p>
                ) : null}
            </div>
            {actions != null ? <div className={APPOINTMENT_ACTIONS}>{actions}</div> : null}
        </div>
        {children}
    </li>
);
