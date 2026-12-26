/**
 * AppointmentForm.tsx — El formulario de una cita: con quién, cuándo, detalles y resumen.
 * Contexto: lo comparten Nueva y Editar cita. Diseño aprobado por Nelson el 23-12-2026.
 * Notas de mantenimiento: el estado vive en useAppointmentForm (shared). El resumen va a la
 * derecha y solo en escritorio: en móvil y tableta repetía lo que se acaba de ver. El pie solo
 * lleva botones (05_ACTION_HIERARCHY §5).
 * @author Frontend Team
 * @since 9.2.0
 */

import React, { useEffect, useId, useRef } from "react";
import type { AppointmentClient } from "@nexia/shared/hooks/scheduling/useAppointmentClient";
import type { AppointmentFormState } from "@nexia/shared/hooks/scheduling/useAppointmentForm";
import {
    SESSION_LOCATION,
    scheduledSessionTypeLabel,
    sessionLocationLabel,
    type ScheduledSessionType,
} from "@nexia/shared/types/scheduling";
import { ClientAvatar } from "@/components/ui/avatar";
import { Alert } from "@/components/ui/feedback";
import { FormCombobox, FormField, Input, Textarea } from "@/components/ui/forms";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { AppointmentFieldError } from "./AppointmentFieldError";
import { AppointmentWhenSection } from "./AppointmentWhenSection";
import {
    APPOINTMENT_CARD,
    APPOINTMENT_CARD_TITLE,
    APPOINTMENT_CLIENT_NAME,
    APPOINTMENT_CLIENT_PLACEHOLDER,
    APPOINTMENT_CLIENT_ROW,
    APPOINTMENT_CLIENT_TEXT,
    APPOINTMENT_COPY,
    APPOINTMENT_FREE,
    APPOINTMENT_GRID_2,
    APPOINTMENT_LAYOUT,
    APPOINTMENT_MUTED,
    APPOINTMENT_SECTIONS,
    APPOINTMENT_SUMMARY,
    APPOINTMENT_SUMMARY_HOUR,
    APPOINTMENT_TAKEN,
    APPOINTMENT_TOUCH_CONTROL,
    APPOINTMENT_TOUCH_INPUT,
    appointmentDay,
    appointmentLocationOptions,
    appointmentTypeOptions,
} from "./appointmentFormPresentation";

const DetailsSection: React.FC<{ form: AppointmentFormState }> = ({ form }) => {
    const id = useId();
    const { draft, change, errors } = form;
    return (
        <section className={APPOINTMENT_CARD} aria-label={APPOINTMENT_COPY.details}>
            <NexiaGlassAccentRim />
            <h2 className={APPOINTMENT_CARD_TITLE}>{APPOINTMENT_COPY.details}</h2>
            <div className={APPOINTMENT_GRID_2}>
                <FormField label="Tipo" required variant="premium" className={APPOINTMENT_TOUCH_CONTROL}>
                    <FormCombobox
                        size="sm"
                        variant="premium"
                        ariaLabel="Tipo de cita"
                        value={draft.sessionType}
                        options={appointmentTypeOptions(draft.sessionType)}
                        onChange={(next) => change({ sessionType: next as ScheduledSessionType })}
                    />
                </FormField>
                <FormField label="Lugar" variant="premium" className={APPOINTMENT_TOUCH_CONTROL}>
                    <FormCombobox
                        size="sm"
                        variant="premium"
                        ariaLabel="Lugar"
                        value={draft.location ?? ""}
                        options={appointmentLocationOptions(draft.location)}
                        onChange={(next) => change({ location: next || null })}
                    />
                </FormField>
            </div>
            {draft.location === SESSION_LOCATION.ONLINE ? (
                <FormField label="Enlace de la reunión" htmlFor={`${id}-link`} variant="premium">
                    <Input
                        id={`${id}-link`}
                        type="url"
                        size="sm"
                        variant="premium"
                        className={APPOINTMENT_TOUCH_INPUT}
                        placeholder="https://meet.google.com/..."
                        value={draft.meetingLink ?? ""}
                        onChange={(event) => change({ meetingLink: event.target.value || null })}
                    />
                    <AppointmentFieldError text={errors.meetingLink} />
                </FormField>
            ) : null}
            <FormField label="Notas" htmlFor={`${id}-notes`} variant="premium">
                <Textarea
                    id={`${id}-notes`}
                    variant="premium"
                    rows={3}
                    placeholder="Lo que quieras recordar de esta cita"
                    value={draft.notes ?? ""}
                    onChange={(event) => change({ notes: event.target.value || null })}
                />
            </FormField>
        </section>
    );
};

const Summary: React.FC<{ form: AppointmentFormState; client: AppointmentClient | null }> = ({ form, client }) => {
    const { draft, endTime, clash, isMoved } = form;
    const what = [
        scheduledSessionTypeLabel(draft.sessionType),
        draft.location ? sessionLocationLabel(draft.location) : null,
    ].filter(Boolean);
    const day = draft.date ? appointmentDay(draft.date) : null;
    return (
        <aside className={APPOINTMENT_SUMMARY} aria-label={APPOINTMENT_COPY.summary}>
            <NexiaGlassAccentRim />
            <h2 className={APPOINTMENT_CARD_TITLE}>{APPOINTMENT_COPY.summary}</h2>
            <div className={APPOINTMENT_CLIENT_ROW}>
                {client ? (
                    <ClientAvatar clientId={client.id} nombre={client.nombre} apellidos={client.apellidos} />
                ) : (
                    <div className={APPOINTMENT_CLIENT_PLACEHOLDER} aria-hidden>
                        ?
                    </div>
                )}
                <div className={APPOINTMENT_CLIENT_TEXT}>
                    <p className={client ? APPOINTMENT_CLIENT_NAME : APPOINTMENT_MUTED}>
                        {client ? `${client.nombre} ${client.apellidos}`.trim() : APPOINTMENT_COPY.noClient}
                    </p>
                    <p className={APPOINTMENT_MUTED}>{what.join(" · ")}</p>
                </div>
            </div>
            <div>
                <p className={APPOINTMENT_SUMMARY_HOUR}>
                    {endTime ? `${draft.startTime} – ${endTime}` : APPOINTMENT_COPY.noHour}
                </p>
                <p className={APPOINTMENT_MUTED}>
                    {[day, draft.minutes > 0 ? `${draft.minutes} minutos` : null].filter(Boolean).join(" · ")}
                </p>
            </div>
            {clash.state === "free" && isMoved ? <p className={APPOINTMENT_FREE}>{APPOINTMENT_COPY.free}</p> : null}
            {clash.state === "taken" ? <p className={APPOINTMENT_TAKEN}>{APPOINTMENT_COPY.taken}</p> : null}
        </aside>
    );
};

interface AppointmentFormProps {
    id: string;
    form: AppointmentFormState;
    client: AppointmentClient | null;
    /** Con quién: se elige en Nueva, se enseña en Editar. */
    clientSection: React.ReactNode;
    /** Solo en Editar. */
    statusSection?: React.ReactNode;
    /** Por qué no se ha podido guardar. */
    saveError: string | null;
    onSubmit: () => void;
}

export const AppointmentForm: React.FC<AppointmentFormProps> = ({
    id,
    form,
    client,
    clientSection,
    statusSection,
    saveError,
    onSubmit,
}) => {
    const formRef = useRef<HTMLFormElement>(null);
    const { failedAttempts } = form;

    useEffect(() => {
        if (failedAttempts === 0 && !saveError) return;
        formRef.current?.querySelector("[data-field-error]")?.scrollIntoView({ block: "center" });
    }, [failedAttempts, saveError]);

    return (
        <form
            ref={formRef}
            id={id}
            noValidate
            className={APPOINTMENT_LAYOUT}
            onSubmit={(event) => {
                event.preventDefault();
                onSubmit();
            }}
        >
            <div className={APPOINTMENT_SECTIONS}>
                {clientSection}
                <AppointmentWhenSection form={form} />
                <DetailsSection form={form} />
                {statusSection}
                {saveError ? (
                    <div data-field-error>
                        <Alert variant="error">{saveError}</Alert>
                    </div>
                ) : null}
            </div>
            <Summary form={form} client={client} />
        </form>
    );
};
