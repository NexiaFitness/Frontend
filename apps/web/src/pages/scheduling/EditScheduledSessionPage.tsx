/**
 * EditScheduledSessionPage.tsx — Editar una cita y cambiar su estado.
 * Contexto: /dashboard/scheduling/:id/edit. Mismo formulario que Nueva cita (AppointmentForm).
 * Notas de mantenimiento: los botones de estado guardan al momento y no salen de la pantalla, para
 * poder deshacer ahí mismo; se llevan también lo que se haya escrito, menos cancelar, que solo
 * cancela. «Guardar cambios» no toca el estado y vuelve a la agenda.
 * @author NEXIA Frontend Team
 * @since v1.0.0 (refactor desde modal)
 */

import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { getMutationErrorMessage, useAppointmentForm, useUpdateScheduledSession } from "@nexia/shared";
import { useGetClientQuery } from "@nexia/shared/api/clientsApi";
import { useGetScheduledSessionQuery } from "@nexia/shared/api/schedulingApi";
import { useGetCurrentTrainerProfileQuery } from "@nexia/shared/api/trainerApi";
import { draftOfAppointment } from "@nexia/shared/hooks/scheduling/useAppointmentForm";
import type { RootState } from "@nexia/shared/store";
import {
    appointmentClientLabel,
    type ScheduledSession,
    type ScheduledSessionUpdate,
    type SessionStatus,
} from "@nexia/shared/types/scheduling";
import type { AppointmentAction } from "@nexia/shared/utils/scheduling/appointmentStatus";
import { DashboardFixedFooter, PageTitle } from "@/components/dashboard/shared";
import { AppointmentClientFixed } from "@/components/scheduling/AppointmentClientSection";
import { AppointmentForm } from "@/components/scheduling/AppointmentForm";
import { AppointmentStatusSection } from "@/components/scheduling/AppointmentStatusSection";
import {
    APPOINTMENT_COPY,
    APPOINTMENT_FOOTER,
    APPOINTMENT_LOADING,
    APPOINTMENT_PAGE,
} from "@/components/scheduling/appointmentFormPresentation";
import { Button } from "@/components/ui/buttons";
import { Alert, LoadingSpinner, extractHttpStatus, useToast } from "@/components/ui/feedback";
import { PlatformHeaderBackButton } from "@/components/ui/surface/PlatformHeaderBackButton";
import { PLATFORM_PAGE_HEADER, PLATFORM_PAGE_TITLE_WRAP } from "@/components/ui/surface/platformPremiumPresentation";

const AGENDA = "/dashboard/scheduling";
const FORM_ID = "edit-scheduled-session";

interface EditAppointmentProps {
    session: ScheduledSession;
    /** Lo guardado se está volviendo a leer. */
    isRefreshing: boolean;
    isOwnAgenda: boolean;
}

const EditAppointment: React.FC<EditAppointmentProps> = ({ session, isRefreshing, isOwnAgenda }) => {
    const navigate = useNavigate();
    const { showSuccess } = useToast();
    const { updateSession, isUpdating } = useUpdateScheduledSession();
    const { data: read } = useGetClientQuery(session.client_id);
    const form = useAppointmentForm({
        trainerId: session.trainer_id,
        initial: draftOfAppointment(session),
        saved: session,
        canReadAgenda: isOwnAgenda,
    });
    const [saveError, setSaveError] = useState<string | null>(null);
    const client = read ?? { id: session.client_id, nombre: appointmentClientLabel(session), apellidos: "" };
    const isSaving = isUpdating || isRefreshing;

    const send = async (data: ScheduledSessionUpdate, done: string): Promise<boolean> => {
        setSaveError(null);
        try {
            await updateSession(session.id, data);
            showSuccess(done);
            return true;
        } catch (error) {
            setSaveError(getMutationErrorMessage(error));
            return false;
        }
    };

    /** `null` si falta algo o la hora no vale para ese estado; el formulario ya lo está diciendo. */
    const written = (status: SessionStatus): ScheduledSessionUpdate | null => {
        if (!form.validate() || !form.endTime || !form.fitsAs(status)) return null;
        const { draft } = form;
        return {
            scheduled_date: draft.date,
            start_time: draft.startTime,
            end_time: form.endTime,
            duration_minutes: draft.minutes,
            session_type: draft.sessionType,
            notes: draft.notes,
            location: draft.location,
            meeting_link: draft.meetingLink,
        };
    };

    const save = async () => {
        const data = written(session.status);
        if (data && (await send(data, APPOINTMENT_COPY.saved))) navigate(AGENDA);
    };

    const applyAction = async ({ to, weight, done }: AppointmentAction) => {
        const data = weight === "cancel" ? {} : written(to);
        if (data) await send({ ...data, status: to }, done);
    };

    return (
        <>
            <AppointmentForm
                id={FORM_ID}
                form={form}
                client={client}
                clientSection={<AppointmentClientFixed client={client} />}
                statusSection={
                    <AppointmentStatusSection
                        status={session.status}
                        isSaving={isSaving}
                        fitsAs={form.fitsAs}
                        onAction={applyAction}
                    />
                }
                saveError={saveError}
                onSubmit={save}
            />
            <DashboardFixedFooter>
                <div className={APPOINTMENT_FOOTER}>
                    <Button type="button" variant="ghost" size="sm" onClick={() => navigate(AGENDA)} disabled={isSaving}>
                        Descartar
                    </Button>
                    <Button
                        type="submit"
                        form={FORM_ID}
                        variant="primary"
                        size="sm"
                        isLoading={isUpdating}
                        disabled={isSaving || !form.fitsAs(session.status)}
                    >
                        Guardar cambios
                    </Button>
                </div>
            </DashboardFixedFooter>
        </>
    );
};

export const EditScheduledSessionPage: React.FC = () => {
    const navigate = useNavigate();
    const sessionId = Number(useParams<{ id: string }>().id);
    const isKnownId = Number.isInteger(sessionId) && sessionId > 0;
    const { user } = useSelector((state: RootState) => state.auth);
    const profile = useGetCurrentTrainerProfileQuery(undefined, { skip: !user || user.role !== "trainer" });
    const appointment = useGetScheduledSessionQuery(sessionId, { skip: !isKnownId });
    const session = appointment.data;
    // Quien dirige un centro puede no tener ficha de entrenador: la cita es entonces de otro.
    const isProfileUnread = profile.isError && extractHttpStatus(profile.error) !== 404;

    return (
        <div className={APPOINTMENT_PAGE}>
            <div className={PLATFORM_PAGE_HEADER}>
                <PageTitle title="Editar cita" className={PLATFORM_PAGE_TITLE_WRAP} />
                <PlatformHeaderBackButton onClick={() => navigate(AGENDA)} label="Volver al calendario" />
            </div>
            {isProfileUnread ? (
                <Alert variant="error">{getMutationErrorMessage(profile.error)}</Alert>
            ) : session && !profile.isLoading ? (
                <EditAppointment
                    key={session.id}
                    session={session}
                    isRefreshing={appointment.isFetching}
                    isOwnAgenda={profile.data?.id === session.trainer_id}
                />
            ) : !isKnownId || appointment.isError ? (
                <Alert variant="error">
                    {!isKnownId || extractHttpStatus(appointment.error) === 404
                        ? APPOINTMENT_COPY.notFound
                        : getMutationErrorMessage(appointment.error)}
                </Alert>
            ) : (
                <div className={APPOINTMENT_LOADING}>
                    <LoadingSpinner size="md" />
                </div>
            )}
        </div>
    );
};
