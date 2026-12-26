/**
 * PriorityAlertsWidget.tsx — Requiere atención: franja de alertas del Inicio.
 * Contexto: crece a lo ancho. Tres de entrada y «Ver todas» abre el resto en la misma franja.
 * Notas de mantenimiento: «Todo en orden» solo se dice con las dos peticiones respondidas. Con
 * la lista de clientes incompleta (más de 50) no se descarta una alerta por no tener el nombre.
 * @author Frontend Team
 * @since v6.2.0
 */

import React, { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, ChevronRight } from "lucide-react";
import { useDashboardAlerts } from "@nexia/shared";
import type { FatigueAlert } from "@nexia/shared/types/training";
import { ClientAvatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { useOpenClientFile } from "@/hooks/useClientFileNavigate";
import {
    useTrainerClientDirectory,
    type TrainerClientName,
} from "@/hooks/trainer/useTrainerClientDirectory";
import { TRAINER_DASHBOARD_COPY } from "@/components/dashboard/trainer/trainerDashboardPresentation";
import {
    TRAINER_HOME_ALERT_TYPE,
    TRAINER_HOME_ALERTS_CLEAR,
    TRAINER_HOME_ALERTS_LOADING,
    TRAINER_HOME_ALERTS_PREVIEW,
    TRAINER_HOME_CARD_TITLE,
    TRAINER_HOME_COPY,
    TRAINER_HOME_LINK,
    TRAINER_HOME_ROW_BODY,
    TRAINER_HOME_ROW_META,
    TRAINER_HOME_SEVERITY,
    trainerHomeAlertGrid,
} from "@/components/dashboard/trainer/trainerHomePresentation";
import { TrainerHomeCard, TrainerHomeError } from "./TrainerHomeCard";

const AlertItem: React.FC<{
    alert: FatigueAlert;
    client: TrainerClientName | undefined;
    onOpen: () => void;
}> = ({ alert, client, onOpen }) => {
    const severity = TRAINER_HOME_SEVERITY[alert.severity];
    const name = client ? `${client.nombre} ${client.apellidos}`.trim() : `Cliente #${alert.client_id}`;

    return (
        <button type="button" className={severity.item} onClick={onOpen}>
            <ClientAvatar clientId={alert.client_id} nombre={client?.nombre} apellidos={client?.apellidos} />
            <span className={TRAINER_HOME_ROW_BODY}>
                <span className="block break-words text-sm font-medium leading-snug text-foreground">{name}</span>
                <span className={cn("block", TRAINER_HOME_ROW_META)}>
                    <span className={severity.text}>{severity.label}</span>
                    {` · ${TRAINER_HOME_ALERT_TYPE[alert.alert_type]}`}
                </span>
            </span>
            <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
        </button>
    );
};

export const PriorityAlertsWidget: React.FC = () => {
    const openClientFile = useOpenClientFile();
    const [expanded, setExpanded] = useState(false);
    const { alerts, isLoading, error, refetch } = useDashboardAlerts();
    const directory = useTrainerClientDirectory();

    const visibleAlerts = useMemo(
        () =>
            directory.isComplete ? alerts.filter((alert) => directory.clients.has(alert.client_id)) : alerts,
        [alerts, directory.clients, directory.isComplete],
    );

    if (error != null || directory.isError) {
        return (
            <TrainerHomeCard title={TRAINER_DASHBOARD_COPY.alertsTitle}>
                <TrainerHomeError
                    message={TRAINER_HOME_COPY.alertsError}
                    onRetry={() => {
                        if (error != null) refetch();
                        if (directory.isError) directory.refetch();
                    }}
                />
            </TrainerHomeCard>
        );
    }

    if (isLoading || directory.isLoading) {
        return <div className={TRAINER_HOME_ALERTS_LOADING} aria-hidden />;
    }

    if (visibleAlerts.length === 0) {
        return (
            <section className={TRAINER_HOME_ALERTS_CLEAR}>
                <NexiaGlassAccentRim />
                <CheckCircle2 className="size-5 shrink-0 text-success" aria-hidden />
                <h2 className={TRAINER_HOME_CARD_TITLE}>{TRAINER_HOME_COPY.alertsClearTitle}</h2>
                <p className="text-sm text-muted-foreground">{TRAINER_HOME_COPY.alertsClearBody}</p>
            </section>
        );
    }

    const canExpand = visibleAlerts.length > TRAINER_HOME_ALERTS_PREVIEW;
    const shown = expanded ? visibleAlerts : visibleAlerts.slice(0, TRAINER_HOME_ALERTS_PREVIEW);

    return (
        <TrainerHomeCard
            title={TRAINER_DASHBOARD_COPY.alertsTitle}
            icon={<AlertTriangle className="size-5 shrink-0 text-destructive" aria-hidden />}
            count={visibleAlerts.length}
            countTone="destructive"
            actions={
                canExpand ? (
                    <button
                        type="button"
                        className={TRAINER_HOME_LINK}
                        aria-expanded={expanded}
                        onClick={() => setExpanded((open) => !open)}
                    >
                        {expanded ? TRAINER_HOME_COPY.showLess : TRAINER_HOME_COPY.showAll}
                    </button>
                ) : null
            }
        >
            <ul className={trainerHomeAlertGrid(shown.length)}>
                {shown.map((alert) => (
                    <li key={alert.id} className="min-w-0">
                        <AlertItem
                            alert={alert}
                            client={directory.clients.get(alert.client_id)}
                            onOpen={() => openClientFile(`/dashboard/clients/${alert.client_id}?focus=alerts`)}
                        />
                    </li>
                ))}
            </ul>
        </TrainerHomeCard>
    );
};
