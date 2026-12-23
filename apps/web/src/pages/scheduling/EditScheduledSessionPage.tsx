/**
 * EditScheduledSessionPage — Vista dedicada para editar una cita.
 *
 * Contexto: /dashboard/scheduling/:id/edit. Carga la cita por id; el cliente no se cambia.
 * Notas: mismos campos y tokens que Nueva cita (newScheduledSessionPresentation.ts).
 *
 * @author NEXIA Frontend Team
 * @since v1.0.0 (refactor desde modal)
 */

import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { PlatformHeaderBackButton } from "@/components/ui/surface/PlatformHeaderBackButton";
import { Button } from "@/components/ui/buttons";
import { Alert, useToast } from "@/components/ui/feedback";
import { Input, FormCombobox, FormField, Textarea, DatePickerButton, TimePickerButton } from "@/components/ui/forms";
import { PageTitle, DashboardFixedFooter } from "@/components/dashboard/shared";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { cn } from "@/lib/utils";
import {
    PLATFORM_PAGE_HEADER,
    PLATFORM_PAGE_TITLE_WRAP,
    PLATFORM_SPEC_GRID,
} from "@/components/ui/surface/platformPremiumPresentation";
import {
    PLATFORM_DASHBOARD_FOOTER_BTN,
    PLATFORM_DASHBOARD_FOOTER_BTN_CHILD,
    PLATFORM_FORM_BODY,
    PLATFORM_FORM_FOOTER_ACTIONS,
    PLATFORM_FORM_SHELL,
} from "@/components/ui/forms/platformFormPresentation";
import { NEXIA_PREMIUM_MODAL_PRIMARY_CTA_CLASS } from "@/components/ui/modals/nexiaPremiumModalPresentation";
import { DASHBOARD_FIXED_FOOTER_PADDING_CLASS } from "@/lib/dashboardScroll";
import {
    SCHEDULE_CANCELLED,
    SCHEDULE_NEW_CONFLICT_ERROR,
    SCHEDULE_NEW_CONFLICT_OK,
    SCHEDULE_NEW_CONFLICT_TEXT_ERROR,
    SCHEDULE_NEW_CONFLICT_TEXT_OK,
    SCHEDULE_NEW_LOCATION_OPTIONS,
    SCHEDULE_NEW_SESSION_TYPE_OPTIONS,
    SCHEDULE_SAVED,
} from "./newScheduledSessionPresentation";

const FORM_VARIANT = "premium" as const;

const EDIT_SCHEDULE_PAGE = cn(
    "relative mx-auto w-full max-w-2xl lg:max-w-3xl px-4 lg:px-8",
    DASHBOARD_FIXED_FOOTER_PADDING_CLASS,
);
const EDIT_SCHEDULE_GLOW =
    "pointer-events-none absolute inset-x-0 -top-4 h-48 bg-[radial-gradient(ellipse_at_top,hsl(var(--primary)/0.12),transparent_70%)]";
const EDIT_SCHEDULE_GRID = cn(PLATFORM_SPEC_GRID, "gap-4 md:grid-cols-2");
const EDIT_SCHEDULE_FOOTER = cn(
    "pointer-events-auto mx-auto w-full max-w-2xl lg:max-w-3xl px-4 lg:px-8",
    PLATFORM_FORM_FOOTER_ACTIONS,
    PLATFORM_DASHBOARD_FOOTER_BTN_CHILD,
);
import {
    useUpdateScheduledSession,
    useScheduleSession,
    getMutationErrorMessage,
} from "@nexia/shared";
import { useGetClientQuery } from "@nexia/shared/api/clientsApi";
import { useGetScheduledSessionQuery } from "@nexia/shared/api/schedulingApi";
import type {
    ScheduledSessionUpdate,
    ScheduledSessionType,
    SessionLocation,
    SessionStatus,
    ConflictCheckState,
    FormFieldErrors,
} from "@nexia/shared/types/scheduling";
import {
    SCHEDULED_SESSION_TYPE,
    SESSION_LOCATION,
    SESSION_STATUS,
    conflictCheckState,
} from "@nexia/shared/types/scheduling";
import { scheduledSessionStatus } from "@/components/scheduling/scheduledSessionPresentation";

const STATUS_OPTIONS = Object.values(SESSION_STATUS).map((value) => ({
    value,
    label: scheduledSessionStatus(value).label,
}));

export const EditScheduledSessionPage: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();
    const sessionId = id ? parseInt(id, 10) : NaN;

    const { data: session, isLoading: isLoadingSession, isError: isErrorSession, error: sessionError } =
        useGetScheduledSessionQuery(sessionId, { skip: !id || isNaN(sessionId) });
    const { updateSession, isUpdating, isError: isUpdateError, error: updateError } = useUpdateScheduledSession();
    const { checkConflict } = useScheduleSession();
    const { showSuccess } = useToast();
    const { data: client } = useGetClientQuery(session?.client_id ?? 0, { skip: !session });

    const [scheduledDate, setScheduledDate] = useState("");
    const [startTime, setStartTime] = useState("");
    const [endTime, setEndTime] = useState("");
    const [durationMinutes, setDurationMinutes] = useState(60);
    const [sessionType, setSessionType] = useState<ScheduledSessionType>(SCHEDULED_SESSION_TYPE.TRAINING);
    const [status, setStatus] = useState<SessionStatus>(session?.status ?? "scheduled");
    const [notes, setNotes] = useState<string | null>(null);
    const [location, setLocation] = useState<SessionLocation | null>(null);
    const [meetingLink, setMeetingLink] = useState<string | null>(null);

    const [formErrors, setFormErrors] = useState<FormFieldErrors>({});
    const [conflictCheck, setConflictCheck] = useState<ConflictCheckState | null>(null);

    useEffect(() => {
        if (session) {
            setScheduledDate(session.scheduled_date);
            setStartTime(session.start_time.slice(0, 5));
            setEndTime(session.end_time.slice(0, 5));
            setDurationMinutes(session.duration_minutes);
            setSessionType(session.session_type as ScheduledSessionType);
            setStatus(session.status);
            setNotes(session.notes);
            setLocation(session.location as SessionLocation | null);
            setMeetingLink(session.meeting_link);
        }
    }, [session]);

    useEffect(() => {
        if (startTime && endTime) {
            const start = new Date(`2000-01-01T${startTime}`);
            const end = new Date(`2000-01-01T${endTime}`);
            const diffMinutes = (end.getTime() - start.getTime()) / (1000 * 60);
            if (diffMinutes > 0) setDurationMinutes(diffMinutes);
        }
    }, [startTime, endTime]);

    const handleCheckConflict = async () => {
        if (!session?.trainer_id || !scheduledDate || !startTime || !endTime) return;
        try {
            const result = await checkConflict(
                session.trainer_id,
                scheduledDate,
                startTime,
                endTime,
                session.id
            );
            setConflictCheck(conflictCheckState(result.has_conflict ? result.conflicts.length : 0));
        } catch {
            setConflictCheck(conflictCheckState(null));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isNaN(sessionId) || !session) return;
        setFormErrors({});
        setConflictCheck(null);

        const errors: Record<string, string> = {};
        if (!scheduledDate) errors.scheduledDate = "Se requiere una fecha";
        if (!startTime) errors.startTime = "Se requiere hora de inicio";
        if (!endTime) errors.endTime = "Se requiere hora de fin";
        if (durationMinutes <= 0) errors.durationMinutes = "La duración debe ser mayor a 0";
        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return;
        }

        const data: ScheduledSessionUpdate = {
            scheduled_date: scheduledDate,
            start_time: startTime,
            end_time: endTime,
            duration_minutes: durationMinutes,
            session_type: sessionType,
            status,
            notes: notes || null,
            location: location ?? null,
            meeting_link: meetingLink ?? null,
        };

        try {
            await updateSession(sessionId, data);
            showSuccess(status === "cancelled" ? SCHEDULE_CANCELLED : SCHEDULE_SAVED);
            navigate("/dashboard/scheduling");
        } catch {
            // Error via isUpdateError / updateError
        }
    };

    if (isLoadingSession) {
        return (
            <div className="px-4 lg:px-8 py-12 text-muted-foreground">Cargando cita...</div>
        );
    }

    if (isErrorSession || !session) {
        return (
            <div className="px-4 lg:px-8 py-12">
                <Alert variant="error">
                    {sessionError ? getMutationErrorMessage(sessionError) : "No encontramos esta cita."}
                </Alert>
                <Button variant="outline" className="mt-4" onClick={() => navigate("/dashboard/scheduling")}>
                    Volver a la agenda
                </Button>
            </div>
        );
    }

    const goCalendar = () => navigate("/dashboard/scheduling");

    return (
        <div className={EDIT_SCHEDULE_PAGE}>
            <div className={EDIT_SCHEDULE_GLOW} aria-hidden />

            <div className={PLATFORM_PAGE_HEADER}>
                <PageTitle
                    title="Editar cita"
                    subtitle={client ? `Con ${client.nombre} ${client.apellidos}` : undefined}
                    className={PLATFORM_PAGE_TITLE_WRAP}
                />
                <PlatformHeaderBackButton onClick={goCalendar} />
            </div>

            <form id="edit-scheduled-session" onSubmit={handleSubmit}>
                <article className={PLATFORM_FORM_SHELL}>
                    <NexiaGlassAccentRim />
                    <div className={PLATFORM_FORM_BODY}>
                        <FormField label="Fecha" required variant={FORM_VARIANT}>
                            <DatePickerButton
                                label="Fecha de la cita"
                                value={scheduledDate}
                                onChange={(next) => {
                                    setScheduledDate(next);
                                    setConflictCheck(null);
                                }}
                                variant="form"
                                aria-label="Fecha de la cita"
                            />
                            {formErrors.scheduledDate ? (
                                <p className="text-sm text-destructive">{formErrors.scheduledDate}</p>
                            ) : null}
                        </FormField>

                        <div className={EDIT_SCHEDULE_GRID}>
                            <FormField label="Hora de inicio" required variant={FORM_VARIANT}>
                                <TimePickerButton
                                    label="Hora de inicio"
                                    value={startTime}
                                    onChange={(next) => {
                                        setStartTime(next);
                                        setConflictCheck(null);
                                    }}
                                    aria-label="Hora de inicio"
                                />
                                {formErrors.startTime ? (
                                    <p className="text-sm text-destructive">{formErrors.startTime}</p>
                                ) : null}
                            </FormField>
                            <FormField label="Hora de fin" required variant={FORM_VARIANT}>
                                <TimePickerButton
                                    label="Hora de fin"
                                    value={endTime}
                                    onChange={(next) => {
                                        setEndTime(next);
                                        setConflictCheck(null);
                                    }}
                                    aria-label="Hora de fin"
                                />
                                {formErrors.endTime ? (
                                    <p className="text-sm text-destructive">{formErrors.endTime}</p>
                                ) : null}
                            </FormField>
                        </div>

                        <FormField label="Duración (minutos)" variant={FORM_VARIANT}>
                            <Input
                                variant={FORM_VARIANT}
                                type="number"
                                value={durationMinutes}
                                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                                min={15}
                                step={15}
                            />
                            {formErrors.durationMinutes ? (
                                <p className="text-sm text-destructive">{formErrors.durationMinutes}</p>
                            ) : null}
                        </FormField>

                        <FormField label="Tipo de cita" required variant={FORM_VARIANT}>
                            <FormCombobox
                                size="sm"
                                variant={FORM_VARIANT}
                                value={sessionType}
                                onChange={(next) => setSessionType(next as ScheduledSessionType)}
                                options={[...SCHEDULE_NEW_SESSION_TYPE_OPTIONS]}
                                ariaLabel="Tipo de cita"
                            />
                        </FormField>

                        <FormField label="Estado" variant={FORM_VARIANT}>
                            <FormCombobox
                                size="sm"
                                variant={FORM_VARIANT}
                                value={status}
                                onChange={(next) => setStatus(next as SessionStatus)}
                                options={STATUS_OPTIONS}
                                ariaLabel="Estado"
                            />
                        </FormField>

                        <FormField label="Ubicación" variant={FORM_VARIANT}>
                            <FormCombobox
                                size="sm"
                                variant={FORM_VARIANT}
                                value={location ?? ""}
                                onChange={(next) =>
                                    setLocation(next ? (next as SessionLocation) : null)
                                }
                                options={[...SCHEDULE_NEW_LOCATION_OPTIONS]}
                                ariaLabel="Ubicación"
                            />
                        </FormField>

                        {location === SESSION_LOCATION.ONLINE ? (
                            <FormField label="Enlace de reunión" variant={FORM_VARIANT}>
                                <Input
                                    variant={FORM_VARIANT}
                                    type="url"
                                    value={meetingLink ?? ""}
                                    onChange={(e) => setMeetingLink(e.target.value || null)}
                                    placeholder="https://meet.google.com/..."
                                />
                            </FormField>
                        ) : null}

                        <FormField label="Notas" variant={FORM_VARIANT}>
                            <Textarea
                                variant={FORM_VARIANT}
                                value={notes ?? ""}
                                onChange={(e) => setNotes(e.target.value || null)}
                                rows={3}
                                placeholder="Notas sobre la cita..."
                            />
                        </FormField>

                        {scheduledDate && startTime && endTime ? (
                            <div>
                                <Button
                                    type="button"
                                    variant="outline-primary"
                                    size="sm"
                                    onClick={handleCheckConflict}
                                    disabled={isUpdating}
                                >
                                    Comprobar si estoy libre
                                </Button>
                                {conflictCheck ? (
                                    <div
                                        role="status"
                                        className={conflictCheck.hasConflict ? SCHEDULE_NEW_CONFLICT_ERROR : SCHEDULE_NEW_CONFLICT_OK}
                                    >
                                        <p
                                            className={
                                                conflictCheck.hasConflict
                                                    ? SCHEDULE_NEW_CONFLICT_TEXT_ERROR
                                                    : SCHEDULE_NEW_CONFLICT_TEXT_OK
                                            }
                                        >
                                            {conflictCheck.message}
                                        </p>
                                    </div>
                                ) : null}
                            </div>
                        ) : null}

                        {isUpdateError && updateError ? (
                            <Alert variant="error">
                                {getMutationErrorMessage(updateError)}
                            </Alert>
                        ) : null}
                    </div>
                </article>
            </form>

            <DashboardFixedFooter>
                <div className={EDIT_SCHEDULE_FOOTER}>
                    <Button
                        type="button"
                        variant="outline-primary"
                        size="sm"
                        className={PLATFORM_DASHBOARD_FOOTER_BTN}
                        onClick={goCalendar}
                        disabled={isUpdating}
                    >
                        Cancelar
                    </Button>
                    <Button
                        type="submit"
                        form="edit-scheduled-session"
                        variant="primary"
                        size="sm"
                        className={cn(
                            PLATFORM_DASHBOARD_FOOTER_BTN,
                            NEXIA_PREMIUM_MODAL_PRIMARY_CTA_CLASS,
                        )}
                        disabled={isUpdating}
                        isLoading={isUpdating}
                    >
                        Guardar cambios
                    </Button>
                </div>
            </DashboardFixedFooter>
        </div>
    );
};
