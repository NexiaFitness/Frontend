/**
 * NewScheduledSessionPage — Vista dedicada para crear sesión agendada
 *
 * Ruta: /dashboard/scheduling/new
 * Query params: date (YYYY-MM-DD), clientId (opcional)
 * Diseño: design/platform/01_PREMIUM_MIGRATION.md · newScheduledSessionPresentation.ts
 *
 * @author NEXIA Frontend Team
 * @since v1.0.0 (refactor desde modal)
 */

import React, { useState, useEffect, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { Search } from "lucide-react";
import { PlatformHeaderBackButton } from "@/components/ui/surface/PlatformHeaderBackButton";
import { Button } from "@/components/ui/buttons";
import { Alert, LoadingSpinner, useToast } from "@/components/ui/feedback";
import { Input, FormCombobox, Textarea, DatePickerButton, TimePickerButton } from "@/components/ui/forms";
import { PageTitle, DashboardFixedFooter } from "@/components/dashboard/shared";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { useScheduleSession, useTrainerFreeHours, getMutationErrorMessage } from "@nexia/shared";
import {
    appointmentEnd,
    appointmentLinkError,
    appointmentMinutes,
    appointmentTimeErrors,
} from "@nexia/shared/utils/scheduling/appointmentTimes";
import { useGetTrainerClientsQuery } from "@nexia/shared/api/clientsApi";
import { useGetCurrentTrainerProfileQuery } from "@nexia/shared/api/trainerApi";
import type { RootState } from "@nexia/shared/store";
import type {
    ScheduleSessionFormData,
    ScheduledSessionType,
    SessionLocation,
    ConflictCheckState,
    FormFieldErrors,
} from "@nexia/shared/types/scheduling";
import { SCHEDULED_SESSION_TYPE, SESSION_LOCATION, conflictCheckState } from "@nexia/shared/types/scheduling";
import {
    SCHEDULE_CREATED,
    SCHEDULE_NEW_BODY,
    SCHEDULE_NEW_CONFLICT_ERROR,
    SCHEDULE_NEW_CONFLICT_OK,
    SCHEDULE_NEW_CONFLICT_TEXT_ERROR,
    SCHEDULE_NEW_CONFLICT_TEXT_OK,
    SCHEDULE_NEW_FIELD_ERROR,
    SCHEDULE_NEW_FIELD_LABEL,
    SCHEDULE_NEW_FIELD_WRAP,
    SCHEDULE_NEW_FOOTER_ACTIONS,
    SCHEDULE_NEW_FORM,
    SCHEDULE_NEW_FORM_GRID_2,
    SCHEDULE_NEW_FORM_GRID_4,
    SCHEDULE_NEW_HEADER,
    SCHEDULE_NEW_HINT,
    SCHEDULE_NEW_LOADING_ROW,
    SCHEDULE_NEW_LOCATION_OPTIONS,
    SCHEDULE_NEW_PAGE,
    SCHEDULE_NEW_SEARCH_ICON,
    SCHEDULE_NEW_SEARCH_INPUT,
    SCHEDULE_NEW_SEARCH_WRAP,
    SCHEDULE_NEW_SESSION_TYPE_OPTIONS,
    SCHEDULE_NEW_SHELL,
    SCHEDULE_NEW_SLOT_BUTTON,
    SCHEDULE_NEW_SLOTS_ROW,
    SCHEDULE_NEW_TITLE_WRAP,
} from "./newScheduledSessionPresentation";
import { toLocalISO } from "@nexia/shared/utils/periodBlockOverlap";

const PAGE_SIZE = 30;
const CLIENT_SEARCH_DEBOUNCE_MS = 500;

export const NewScheduledSessionPage: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const dateParam = searchParams.get("date");
    const clientIdParam = searchParams.get("clientId");

    const { showSuccess } = useToast();
    const { user } = useSelector((state: RootState) => state.auth);
    const { data: trainerProfile, isLoading: isLoadingProfile } = useGetCurrentTrainerProfileQuery(undefined, {
        skip: !user || user.role !== "trainer",
    });
    const trainerId = trainerProfile?.id ?? 0;

    const {
        createSession,
        checkConflict,
        isLoading: isCreating,
        isError: isCreateError,
        error: createError,
    } = useScheduleSession();

    const [clientSearchInput, setClientSearchInput] = useState("");
    const [debouncedClientSearch, setDebouncedClientSearch] = useState("");

    const {
        data: clientsData,
        isLoading: isLoadingClients,
        isError: isClientsError,
        error: clientsError,
    } = useGetTrainerClientsQuery(
        {
            trainerId,
            page: 1,
            per_page: PAGE_SIZE,
            filters: { search: debouncedClientSearch || undefined },
        },
        { skip: !trainerId }
    );

    // Solo la primera carga: una búsqueda, aunque no encuentre a nadie, no quita el formulario.
    const isClientsPending = isLoadingProfile || isLoadingClients;

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedClientSearch(clientSearchInput);
        }, CLIENT_SEARCH_DEBOUNCE_MS);
        return () => clearTimeout(timer);
    }, [clientSearchInput]);

    const [formData, setFormData] = useState<ScheduleSessionFormData>({
        trainerId,
        clientId: 0,
        scheduledDate: dateParam || toLocalISO(new Date()),
        startTime: "09:00",
        endTime: "10:00",
        durationMinutes: 60,
        sessionType: SCHEDULED_SESSION_TYPE.TRAINING,
        notes: null,
        location: null,
        meetingLink: null,
    });

    const [formErrors, setFormErrors] = useState<FormFieldErrors>({});
    const [conflictCheck, setConflictCheck] = useState<ConflictCheckState | null>(null);

    useEffect(() => {
        if (trainerId) {
            setFormData((prev) => ({ ...prev, trainerId }));
        }
    }, [trainerId]);

    useEffect(() => {
        if (dateParam) {
            setFormData((prev) => ({ ...prev, scheduledDate: dateParam }));
        }
    }, [dateParam]);

    useEffect(() => {
        if (clientIdParam && clientsData?.items) {
            const clientId = Number(clientIdParam);
            const exists = clientsData.items.some((c) => c.id === clientId);
            if (exists) {
                setFormData((prev) => ({ ...prev, clientId }));
            }
        }
    }, [clientIdParam, clientsData]);

    const durationMinutes = appointmentMinutes(formData.startTime, formData.endTime);
    const freeHours = useTrainerFreeHours(trainerId, formData.scheduledDate, durationMinutes);

    const handleTimes = (startTime: string, endTime: string | null) => {
        if (endTime == null) return;
        setFormData((prev) => ({ ...prev, startTime, endTime }));
        setConflictCheck(null);
    };

    const clientOptions = useMemo(
        () =>
            (clientsData?.items ?? []).map((c) => ({
                value: c.id.toString(),
                label: `${c.nombre} ${c.apellidos}`,
            })),
        [clientsData?.items]
    );

    const sessionTypeOptions = useMemo(
        () => SCHEDULE_NEW_SESSION_TYPE_OPTIONS.map((opt) => ({ ...opt })),
        []
    );

    const locationOptions = useMemo(
        () => SCHEDULE_NEW_LOCATION_OPTIONS.map((opt) => ({ ...opt })),
        []
    );

    const handleCheckConflict = async () => {
        if (!formData.trainerId || !formData.scheduledDate || !formData.startTime || !formData.endTime) return;
        try {
            const result = await checkConflict(
                formData.trainerId,
                formData.scheduledDate,
                formData.startTime,
                formData.endTime,
                null
            );
            setConflictCheck(conflictCheckState(result.has_conflict ? result.conflicts.length : 0));
        } catch {
            setConflictCheck(conflictCheckState(null));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormErrors({});
        setConflictCheck(null);

        const errors = appointmentTimeErrors(formData.scheduledDate, formData.startTime, formData.endTime);
        if (!formData.clientId) errors.clientId = "Se requiere seleccionar un cliente";
        const linkError =
            formData.location === SESSION_LOCATION.ONLINE ? appointmentLinkError(formData.meetingLink) : null;
        if (linkError) errors.meetingLink = linkError;

        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            return;
        }

        try {
            await createSession({ ...formData, durationMinutes });
            showSuccess(SCHEDULE_CREATED);
            navigate("/dashboard/scheduling");
        } catch {
            // Error shown via isCreateError / createError
        }
    };

    return (
        <>
            <div className={SCHEDULE_NEW_PAGE}>
                <div className={SCHEDULE_NEW_HEADER}>
                    <PageTitle
                        title="Nueva cita"
                        subtitle="Programa una cita con tu cliente"
                        className={SCHEDULE_NEW_TITLE_WRAP}
                    />
                    <PlatformHeaderBackButton
                        onClick={() => navigate("/dashboard/scheduling")}
                        label="Volver al calendario"
                    />
                </div>

                <article className={SCHEDULE_NEW_SHELL}>
                    <NexiaGlassAccentRim />
                    <div className={SCHEDULE_NEW_BODY}>
                        {isClientsPending ? (
                            <div className={SCHEDULE_NEW_LOADING_ROW}>
                                <LoadingSpinner size="md" />
                                <span className="ml-3 text-sm text-muted-foreground">Cargando clientes...</span>
                            </div>
                        ) : (
                            <form
                                id="new-scheduled-session-form"
                                onSubmit={handleSubmit}
                                noValidate
                                className={SCHEDULE_NEW_FORM}
                            >
                                {isClientsError ? (
                                    <Alert variant="error">{getMutationErrorMessage(clientsError)}</Alert>
                                ) : null}
                                <div className={SCHEDULE_NEW_FORM_GRID_2}>
                                    <div className={SCHEDULE_NEW_FIELD_WRAP}>
                                        <label htmlFor="new-schedule-client-search" className={SCHEDULE_NEW_FIELD_LABEL}>
                                            Buscar cliente
                                        </label>
                                        <div className={SCHEDULE_NEW_SEARCH_WRAP}>
                                            <Search className={SCHEDULE_NEW_SEARCH_ICON} aria-hidden />
                                            <Input
                                                id="new-schedule-client-search"
                                                type="text"
                                                size="sm"
                                                value={clientSearchInput}
                                                onChange={(e) => setClientSearchInput(e.target.value)}
                                                placeholder="Nombre, apellidos o mail..."
                                                className={SCHEDULE_NEW_SEARCH_INPUT}
                                                aria-label="Buscar cliente"
                                            />
                                        </div>
                                    </div>
                                    <div className={SCHEDULE_NEW_FIELD_WRAP}>
                                        <label htmlFor="new-schedule-client" className={SCHEDULE_NEW_FIELD_LABEL}>
                                            Cliente *
                                        </label>
                                        <FormCombobox
                                            id="new-schedule-client"
                                            value={formData.clientId ? formData.clientId.toString() : ""}
                                            onChange={(value) =>
                                                setFormData({ ...formData, clientId: value ? Number(value) : 0 })
                                            }
                                            options={clientOptions}
                                            placeholder={
                                                clientOptions.length > 0
                                                    ? "Seleccionar cliente"
                                                    : debouncedClientSearch
                                                      ? "Nadie coincide con la búsqueda"
                                                      : "No llevas clientes en esta empresa"
                                            }
                                            ariaLabel="Cliente"
                                            className="w-full"
                                        />
                                        {formErrors.clientId && (
                                            <p className={SCHEDULE_NEW_FIELD_ERROR}>{formErrors.clientId}</p>
                                        )}
                                    </div>
                                </div>

                                <div className={SCHEDULE_NEW_FORM_GRID_2}>
                                    <div className={SCHEDULE_NEW_FIELD_WRAP}>
                                        <span className={SCHEDULE_NEW_FIELD_LABEL}>Fecha *</span>
                                        <DatePickerButton
                                            label="Seleccionar fecha"
                                            value={formData.scheduledDate}
                                            onChange={(val) => {
                                                setFormData({ ...formData, scheduledDate: val });
                                                setConflictCheck(null);
                                            }}
                                            variant="form"
                                            aria-label="Fecha de la cita"
                                        />
                                        {formErrors.scheduledDate && (
                                            <p className={SCHEDULE_NEW_FIELD_ERROR}>{formErrors.scheduledDate}</p>
                                        )}
                                    </div>
                                    <div className={SCHEDULE_NEW_FIELD_WRAP}>
                                        <span className={SCHEDULE_NEW_FIELD_LABEL}>Tipo de cita *</span>
                                        <FormCombobox
                                            value={formData.sessionType}
                                            onChange={(value) =>
                                                setFormData({
                                                    ...formData,
                                                    sessionType: value as ScheduledSessionType,
                                                })
                                            }
                                            options={sessionTypeOptions}
                                            ariaLabel="Tipo de cita"
                                            className="w-full"
                                        />
                                    </div>
                                </div>

                                <div className={SCHEDULE_NEW_FORM_GRID_4}>
                                    <div className={SCHEDULE_NEW_FIELD_WRAP}>
                                        <span className={SCHEDULE_NEW_FIELD_LABEL}>Hora inicio *</span>
                                        <TimePickerButton
                                            label="Hora inicio"
                                            value={formData.startTime}
                                            onChange={(val) =>
                                                handleTimes(val, appointmentEnd(val, durationMinutes) ?? formData.endTime)
                                            }
                                            aria-label="Hora de inicio"
                                        />
                                        {formErrors.startTime && (
                                            <p className={SCHEDULE_NEW_FIELD_ERROR}>{formErrors.startTime}</p>
                                        )}
                                    </div>
                                    <div className={SCHEDULE_NEW_FIELD_WRAP}>
                                        <span className={SCHEDULE_NEW_FIELD_LABEL}>Hora fin *</span>
                                        <TimePickerButton
                                            label="Hora fin"
                                            value={formData.endTime}
                                            onChange={(val) => handleTimes(formData.startTime, val)}
                                            aria-label="Hora de fin"
                                        />
                                        {formErrors.endTime && (
                                            <p className={SCHEDULE_NEW_FIELD_ERROR}>{formErrors.endTime}</p>
                                        )}
                                    </div>
                                    <div className={SCHEDULE_NEW_FIELD_WRAP}>
                                        <label htmlFor="new-schedule-duration" className={SCHEDULE_NEW_FIELD_LABEL}>
                                            Duración (min)
                                        </label>
                                        <Input
                                            id="new-schedule-duration"
                                            type="number"
                                            size="sm"
                                            value={durationMinutes}
                                            onChange={(e) =>
                                                handleTimes(
                                                    formData.startTime,
                                                    appointmentEnd(formData.startTime, Number(e.target.value)),
                                                )
                                            }
                                            min={15}
                                            step={15}
                                            required
                                        />
                                    </div>
                                    <div className={SCHEDULE_NEW_FIELD_WRAP}>
                                        <span className={SCHEDULE_NEW_FIELD_LABEL}>Ubicación</span>
                                        <FormCombobox
                                            value={formData.location ?? ""}
                                            onChange={(value) =>
                                                setFormData({
                                                    ...formData,
                                                    location: value ? (value as SessionLocation) : null,
                                                })
                                            }
                                            options={locationOptions}
                                            placeholder="Ubicación..."
                                            ariaLabel="Ubicación"
                                            className="w-full"
                                        />
                                    </div>
                                </div>

                                {formData.location === SESSION_LOCATION.ONLINE && (
                                    <div className={SCHEDULE_NEW_FIELD_WRAP}>
                                        <label htmlFor="new-schedule-meeting-link" className={SCHEDULE_NEW_FIELD_LABEL}>
                                            Enlace de reunión
                                        </label>
                                        <Input
                                            id="new-schedule-meeting-link"
                                            type="url"
                                            size="sm"
                                            value={formData.meetingLink ?? ""}
                                            onChange={(e) =>
                                                setFormData({ ...formData, meetingLink: e.target.value || null })
                                            }
                                            placeholder="https://meet.google.com/..."
                                        />
                                        {formErrors.meetingLink && (
                                            <p className={SCHEDULE_NEW_FIELD_ERROR}>{formErrors.meetingLink}</p>
                                        )}
                                    </div>
                                )}

                                {formData.scheduledDate && trainerId > 0 && (
                                    <div className={SCHEDULE_NEW_FIELD_WRAP}>
                                        <span className={SCHEDULE_NEW_FIELD_LABEL}>Horas libres</span>
                                        {freeHours.isLoading ? (
                                            <p className={SCHEDULE_NEW_HINT}>
                                                Buscando tus horas libres...
                                            </p>
                                        ) : freeHours.notice ? (
                                            <p className={SCHEDULE_NEW_HINT}>{freeHours.notice}</p>
                                        ) : (
                                            <div className={SCHEDULE_NEW_SLOTS_ROW}>
                                                {freeHours.slots.map((slot, idx) => (
                                                    <Button
                                                        key={`${slot.start_time}-${slot.end_time}-${idx}`}
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        className={SCHEDULE_NEW_SLOT_BUTTON}
                                                        onClick={() => handleTimes(slot.start_time, slot.end_time)}
                                                    >
                                                        {slot.start_time} – {slot.end_time}
                                                    </Button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}

                                <div className={SCHEDULE_NEW_FIELD_WRAP}>
                                    <label htmlFor="new-schedule-notes" className={SCHEDULE_NEW_FIELD_LABEL}>
                                        Notas
                                    </label>
                                    <Textarea
                                        id="new-schedule-notes"
                                        value={formData.notes ?? ""}
                                        onChange={(e) =>
                                            setFormData({ ...formData, notes: e.target.value || null })
                                        }
                                        rows={3}
                                        placeholder="Notas sobre la cita..."
                                    />
                                </div>

                                {formData.scheduledDate && formData.startTime && formData.endTime && (
                                    <div>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={handleCheckConflict}
                                            disabled={isCreating}
                                        >
                                            Comprobar si estoy libre
                                        </Button>
                                        {conflictCheck && (
                                            <div
                                                className={
                                                    conflictCheck.hasConflict
                                                        ? SCHEDULE_NEW_CONFLICT_ERROR
                                                        : SCHEDULE_NEW_CONFLICT_OK
                                                }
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
                                        )}
                                    </div>
                                )}

                                {isCreateError && createError ? (
                                    <Alert variant="error">{getMutationErrorMessage(createError)}</Alert>
                                ) : null}
                            </form>
                        )}
                    </div>
                </article>
            </div>

            <DashboardFixedFooter>
                <div className={SCHEDULE_NEW_FOOTER_ACTIONS}>
                    <Button
                        type="button"
                        variant="outline-destructive"
                        size="sm"
                        onClick={() => navigate("/dashboard/scheduling")}
                        disabled={isCreating}
                    >
                        Cancelar
                    </Button>
                    <Button
                        type="submit"
                        form="new-scheduled-session-form"
                        variant="primary"
                        size="sm"
                        disabled={isCreating || isClientsPending}
                    >
                        {isCreating ? "Guardando..." : "Crear cita"}
                    </Button>
                </div>
            </DashboardFixedFooter>
        </>
    );
};
