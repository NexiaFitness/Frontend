/**
 * AppointmentFieldError.tsx — Qué falta en un campo de la cita.
 * Contexto: AppointmentForm lleva la pantalla al primero de estos avisos al no poder guardar.
 * @author Frontend Team
 * @since 9.2.0
 */

import React from "react";
import { APPOINTMENT_ERROR } from "./appointmentFormPresentation";

export const AppointmentFieldError: React.FC<{ text?: string }> = ({ text }) =>
    text ? (
        <p role="alert" data-field-error className={APPOINTMENT_ERROR}>
            {text}
        </p>
    ) : null;
