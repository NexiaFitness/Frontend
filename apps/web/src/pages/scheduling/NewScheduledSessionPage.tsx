/**
 * NewScheduledSessionPage.tsx — Nueva cita.
 * Contexto: /dashboard/scheduling/new. Con `?date=` llega del calendario y con `?clientId=`, de la
 * ficha de un cliente.
 * Notas de mantenimiento: la hora no viene puesta, se elige. El formulario es AppointmentForm.
 * @author NEXIA Frontend Team
 * @since v1.0.0 (refactor desde modal)
 */

import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { getMutationErrorMessage, useAppointmentClient, useAppointmentForm, useScheduleSession } from "@nexia/shared";
import { useGetCurrentTrainerProfileQuery } from "@nexia/shared/api/trainerApi";
import type { RootState } from "@nexia/shared/store";
import { SCHEDULED_SESSION_TYPE, type AppointmentDraft } from "@nexia/shared/types/scheduling";
import { madridTodayDateKey } from "@nexia/shared/utils/athlete/athleteCalendarUtils";
import { DEFAULT_APPOINTMENT_MINUTES } from "@nexia/shared/utils/scheduling/appointmentTimes";
import { DashboardFixedFooter } from "@/components/dashboard/shared";
import { AppointmentClientPicker } from "@/components/scheduling/AppointmentClientSection";
import { AppointmentForm } from "@/components/scheduling/AppointmentForm";
import { AppointmentPageFrame } from "@/components/scheduling/AppointmentPageFrame";
import {
    APPOINTMENT_COPY,
    APPOINTMENT_FOOTER,
    APPOINTMENT_LOADING,
    APPOINTMENT_LOADING_CARD,
} from "@/components/scheduling/appointmentFormPresentation";
import { Button } from "@/components/ui/buttons";
import { Alert, extractHttpStatus, useToast } from "@/components/ui/feedback";
import { NexiaSkeletonCard } from "@/components/ui/skeleton";
import { APPOINTMENT_AGENDA, useAppointmentExit } from "@/hooks/trainer/useAppointmentExit";

const HEADING = { title: "Nueva cita", subtitle: "Elige a quién y a qué hora" };
const FORM_ID = "new-scheduled-session-form";

function linkedDraft(date: string | null): AppointmentDraft {
    return {
        date: date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : madridTodayDateKey(),
        startTime: "",
        minutes: DEFAULT_APPOINTMENT_MINUTES,
        sessionType: SCHEDULED_SESSION_TYPE.TRAINING,
        location: null,
        meetingLink: null,
        notes: null,
    };
}

function linkedClientId(value: string | null): number | null {
    const id = Number(value);
    return Number.isInteger(id) && id > 0 ? id : null;
}

const NewAppointment: React.FC<{ trainerId: number }> = ({ trainerId }) => {
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const { showSuccess } = useToast();
    const { createSession, isCreating } = useScheduleSession();
    const linkedId = linkedClientId(params.get("clientId"));
    const choice = useAppointmentClient(trainerId, linkedId);
    const form = useAppointmentForm({ trainerId, initial: linkedDraft(params.get("date")), canReadAgenda: true });
    const [isClientMissing, setIsClientMissing] = useState(false);
    const [saveError, setSaveError] = useState<string | null>(null);
    const { client } = choice;
    const isHourTaken = form.saveBlock != null;
    const exit = useAppointmentExit(form.isChanged || (client != null && client.id !== linkedId));

    const create = async () => {
        setSaveError(null);
        setIsClientMissing(client == null);
        const isValid = form.validate();
        if (!isValid || !client || !form.endTime || isHourTaken) return;
        const { date, startTime, minutes, ...details } = form.draft;
        try {
            await createSession({
                ...details,
                trainerId,
                clientId: client.id,
                scheduledDate: date,
                startTime,
                endTime: form.endTime,
                durationMinutes: minutes,
            });
            showSuccess(APPOINTMENT_COPY.created);
            exit.leave();
        } catch (error) {
            setSaveError(getMutationErrorMessage(error));
        }
    };

    return (
        <AppointmentPageFrame {...HEADING} exit={exit}>
            <AppointmentForm
                id={FORM_ID}
                form={form}
                client={client}
                clientSection={
                    <AppointmentClientPicker
                        choice={choice}
                        error={isClientMissing && !client ? APPOINTMENT_COPY.clientMissing : undefined}
                    />
                }
                saveError={saveError}
                onSubmit={create}
            />
            <DashboardFixedFooter>
                <div className={APPOINTMENT_FOOTER}>
                    <Button
                        type="button"
                        variant="ghost-primary"
                        size="sm"
                        onClick={() => navigate(APPOINTMENT_AGENDA)}
                        disabled={isCreating}
                    >
                        Cancelar
                    </Button>
                    <Button
                        type="submit"
                        form={FORM_ID}
                        variant="primary"
                        size="sm"
                        isLoading={isCreating}
                        disabled={isCreating || choice.isLinkLoading || isHourTaken}
                    >
                        Crear cita
                    </Button>
                </div>
            </DashboardFixedFooter>
        </AppointmentPageFrame>
    );
};

export const NewScheduledSessionPage: React.FC = () => {
    const { user } = useSelector((state: RootState) => state.auth);
    const profile = useGetCurrentTrainerProfileQuery(undefined, { skip: !user || user.role !== "trainer" });

    if (profile.data) return <NewAppointment trainerId={profile.data.id} />;
    return (
        <AppointmentPageFrame {...HEADING}>
            {profile.isError ? (
                <Alert variant="error">
                    {extractHttpStatus(profile.error) === 404
                        ? APPOINTMENT_COPY.noProfile
                        : getMutationErrorMessage(profile.error)}
                </Alert>
            ) : (
                <div className={APPOINTMENT_LOADING} role="status" aria-label="Cargando la cita">
                    <NexiaSkeletonCard className={APPOINTMENT_LOADING_CARD} />
                </div>
            )}
        </AppointmentPageFrame>
    );
};
