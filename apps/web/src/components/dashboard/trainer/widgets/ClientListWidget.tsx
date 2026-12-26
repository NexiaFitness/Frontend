/**
 * ClientListWidget.tsx — Mis clientes en el Inicio: los seis primeros y la salida a la lista.
 * Contexto: comparte la actividad con RecentActivityWidget para marcar quién se ha movido hoy.
 * Notas de mantenimiento: `overflow-visible` porque las pistas de las métricas salen de la tarjeta.
 * @author Frontend Team
 * @since v6.2.0
 */

import React, { useMemo } from "react";
import { useGetClientsWithMetricsQuery } from "@nexia/shared/api/clientsApi";
import { useOpenClientFile } from "@/hooks/useClientFileNavigate";
import { useTrainerClientDirectory } from "@/hooks/trainer/useTrainerClientDirectory";
import { useTrainerRecentActivity } from "@/hooks/trainer/useTrainerRecentActivity";
import { TRAINER_DASHBOARD_COPY } from "@/components/dashboard/trainer/trainerDashboardPresentation";
import {
    TRAINER_HOME_COPY,
    TRAINER_HOME_LIST,
    TRAINER_HOME_LIST_ENTRY,
    TRAINER_HOME_NOTE,
    TRAINER_HOME_SKELETON_ROW,
} from "@/components/dashboard/trainer/trainerHomePresentation";
import { ClientListCard } from "./ClientListCard";
import { TrainerHomeCard, TrainerHomeError, TrainerHomeLink } from "./TrainerHomeCard";

const CLIENTS_SHOWN = 6;
const RECENT_MS = 24 * 60 * 60 * 1000;

export const ClientListWidget: React.FC = () => {
    const openClientFile = useOpenClientFile();
    const directory = useTrainerClientDirectory();
    const { trainerId } = directory;
    const roster = useGetClientsWithMetricsQuery(
        { trainer_id: trainerId ?? 0, page: 1, page_size: CLIENTS_SHOWN },
        { skip: trainerId == null },
    );
    const { items: activity } = useTrainerRecentActivity();

    const activeClientIds = useMemo(() => {
        const cutoff = Date.now() - RECENT_MS;
        return new Set(
            activity.flatMap(({ client_id, timestamp }) =>
                client_id && new Date(timestamp).getTime() >= cutoff ? [client_id] : [],
            ),
        );
    }, [activity]);

    const profileFailed = trainerId == null && directory.isError;

    const renderClients = () => {
        if (profileFailed || (roster.isError && !roster.data)) {
            return (
                <TrainerHomeError
                    message={TRAINER_HOME_COPY.clientsError}
                    onRetry={() => (profileFailed ? directory.refetch() : void roster.refetch())}
                />
            );
        }
        if (!roster.data) {
            return (
                <div aria-hidden>
                    <div className={TRAINER_HOME_SKELETON_ROW} />
                    <div className={TRAINER_HOME_SKELETON_ROW} />
                    <div className={TRAINER_HOME_SKELETON_ROW} />
                </div>
            );
        }
        if (roster.data.items.length === 0) {
            return <p className={TRAINER_HOME_NOTE}>{TRAINER_DASHBOARD_COPY.noClients}</p>;
        }
        return (
            <ul className={TRAINER_HOME_LIST}>
                {roster.data.items.map((client) => (
                    <li key={client.id} className={TRAINER_HOME_LIST_ENTRY}>
                        <ClientListCard
                            client={client}
                            hasRecentActivity={activeClientIds.has(client.id)}
                            onClick={() => openClientFile(`/dashboard/clients/${client.id}`)}
                        />
                    </li>
                ))}
            </ul>
        );
    };

    return (
        <TrainerHomeCard
            title={TRAINER_DASHBOARD_COPY.clientsTitle}
            className="overflow-visible"
            actions={
                <TrainerHomeLink to="/dashboard/clients">{TRAINER_DASHBOARD_COPY.viewAllClients}</TrainerHomeLink>
            }
        >
            {renderClients()}
        </TrainerHomeCard>
    );
};
