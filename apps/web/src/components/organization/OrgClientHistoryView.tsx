/**
 * OrgClientHistoryView.tsx — Ficha de cliente del portal empresa.
 * Contexto: arriba, quién lo lleva y en qué centro; luego cómo va; al final, el servicio. Una
 * sección sin datos es una línea, no una tarjeta vacía.
 * Notas de mantenimiento: en escritorio el entrenador va en la columna derecha; en tableta y móvil,
 * lo primero. En móvil las secciones se pliegan. Las secciones están en orgClientHistorySections.
 * @author Frontend Team
 * @since 2026-12-15
 */

import React from "react";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { useDashboardScreenBack } from "@/hooks/useDashboardScreenBack";
import type { OrgClientHistory } from "@nexia/shared";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/buttons/Button";
import { buttonClass } from "@/components/ui/buttons/buttonPresentation";
import { PlatformHeaderBackButton } from "@/components/ui/surface/PlatformHeaderBackButton";
import { Alert } from "@/components/ui/feedback/Alert";
import { LoadingSpinner } from "@/components/ui/feedback/LoadingSpinner";
import { NexiaEmptyState } from "@/components/ui/feedback/NexiaEmptyState";
import { NEXIA_TONE_BADGE_VARIANT } from "@/components/ui/tone/tonePresentation";
import type { ServiceAction } from "@/hooks/clients/useClientServiceChange";
import type { OrgClientAppointmentsState } from "@/hooks/organization/useOrgClientAppointments";
import type { OrgQueryStatus } from "@/hooks/organization/useOrgCompany";
import { useOrgPortalPageHeader } from "@/hooks/organization/useOrgPortalPageHeader";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { noTrainerBody } from "./appointmentHandoverCopy";
import { OrgClientCenterCard } from "./OrgClientCenterCard";
import { OrgClientFigures } from "./OrgClientFigures";
import { OrgClientHistorySection } from "./OrgClientHistorySection";
import { OrgClientServiceCard } from "./OrgClientServiceCard";
import { OrgClientTrainerCard } from "./OrgClientTrainerCard";
import { OrgPortalHeader } from "./OrgPortalHeader";
import { orgClientHistorySince, orgClientHistoryStatus } from "./orgClientHistoryCopy";
import {
    ORG_CLIENT_HISTORY_BACK,
    ORG_CLIENT_HISTORY_BACK_SHORT,
    ORG_CLIENT_HISTORY_EMPTY_ROW,
    ORG_CLIENT_HISTORY_ERROR,
    ORG_CLIENT_HISTORY_LAYOUT,
    ORG_CLIENT_HISTORY_MISSING,
    ORG_CLIENT_HISTORY_SECTION_TITLE,
} from "./orgClientHistoryPresentation";
import { orgClientHistorySections } from "./orgClientHistorySections";
import { personLabel } from "./orgSupervisionCopy";
import {
    ORG_PORTAL_META,
    ORG_PORTAL_PAGE,
    ORG_PORTAL_SECTION,
    ORG_PORTAL_STACK,
} from "./organizationPortalPresentation";

export type OrgClientHistoryViewProps = {
    history: OrgClientHistory | null;
    status: OrgQueryStatus;
    backHref: string;
    showSite: boolean;
    onRetry: () => void;
    assignLabel: "Asignar" | "Reasignar";
    onAssign: () => void;
    onRelease: () => void;
    /** Cambiar de centro. Sin ella no hay más de un centro. */
    onMove?: () => void;
    onLeave: () => void;
    onReactivate: () => void;
    onPause: () => void;
    onResume: () => void;
    servicePending?: ServiceAction | null;
    serviceError?: string | null;
    appointments: OrgClientAppointmentsState;
    today?: Date;
};

export const OrgClientHistoryView: React.FC<OrgClientHistoryViewProps> = ({
    history,
    status,
    backHref,
    showSite,
    onRetry,
    onMove,
    ...rest
}) => {
    const move = history?.service_status === "left" ? undefined : onMove;
    const goBack = useDashboardScreenBack(backHref);
    const header = useOrgPortalPageHeader(
        history == null ? "Cliente" : personLabel(history.nombre, history.apellidos),
    );
    const facts = [
        header.subtitle,
        showSite && move == null ? history?.home_gym_name : null,
        history == null ? null : orgClientHistorySince(history.with_company_since),
    ]
        .filter((part) => part != null && part !== "")
        .join(" · ");
    const subtitle = facts.charAt(0).toLocaleUpperCase("es") + facts.slice(1);
    const chip = history == null ? null : orgClientHistoryStatus(history);

    return (
        <div className={ORG_PORTAL_PAGE}>
            <div className={ORG_PORTAL_STACK}>
                <div>
                    <div className="mb-2 lg:hidden">
                        <PlatformHeaderBackButton onClick={goBack} />
                    </div>
                    <OrgPortalHeader
                        eyebrow={header.eyebrow}
                        title={header.title}
                        subtitle={subtitle}
                        action={
                            <Link
                                to={backHref}
                                aria-label={ORG_CLIENT_HISTORY_BACK}
                                className={buttonClass(
                                    "ghost-primary",
                                    "sm",
                                    "hidden min-h-touch shrink-0 gap-1.5 lg:inline-flex",
                                )}
                            >
                                <ArrowLeft className="size-4 shrink-0" aria-hidden />
                                {ORG_CLIENT_HISTORY_BACK_SHORT}
                            </Link>
                        }
                    />
                    {chip != null ? (
                        <Badge variant={NEXIA_TONE_BADGE_VARIANT[chip.tone]} className="-mt-4">
                            {chip.label}
                        </Badge>
                    ) : null}
                </div>
                {status === "loading" ? (
                    <div className="flex justify-center py-16">
                        <LoadingSpinner size="lg" />
                    </div>
                ) : status === "error" ? (
                    <Alert variant="error">
                        {ORG_CLIENT_HISTORY_ERROR}
                        <Button type="button" variant="ghost-primary" className="ml-2" onClick={onRetry}>
                            Reintentar
                        </Button>
                    </Alert>
                ) : history == null ? (
                    <NexiaEmptyState title={ORG_CLIENT_HISTORY_MISSING} />
                ) : (
                    <ClientRecord history={history} onMove={move} {...rest} />
                )}
            </div>
        </div>
    );
};

type ClientRecordProps = Omit<
    OrgClientHistoryViewProps,
    "history" | "status" | "backHref" | "showSite" | "onRetry"
> & { history: OrgClientHistory };

function ClientRecord({
    history,
    assignLabel,
    onAssign,
    onRelease,
    onMove,
    onLeave,
    onReactivate,
    onPause,
    onResume,
    servicePending = null,
    serviceError = null,
    appointments,
    today = new Date(),
}: ClientRecordProps) {
    const collapsible = !useMediaQuery("(min-width: 768px)");
    const [toggled, setToggled] = React.useState<Record<string, boolean>>({});
    const left = history.service_status === "left";
    const hasTrainer = history.trainer_id != null;
    const sections = orgClientHistorySections(history, appointments);
    const filled = sections.filter((section) => section.empty == null);
    const empty = sections.filter((section) => section.empty != null);
    const service = (
        <OrgClientServiceCard
            clientName={personLabel(history.nombre, history.apellidos)}
            status={history.service_status}
            hasTrainer={hasTrainer}
            pending={servicePending}
            error={serviceError}
            onPause={onPause}
            onResume={onResume}
            onLeave={onLeave}
            onReactivate={onReactivate}
        />
    );

    return (
        <div className={ORG_CLIENT_HISTORY_LAYOUT}>
            <div className="flex min-w-0 flex-col gap-4 lg:col-start-2 lg:row-start-1">
                {left ? (
                    service
                ) : (
                    <OrgClientTrainerCard
                        clientFirstName={history.nombre}
                        trainerName={
                            hasTrainer
                                ? personLabel(history.trainer_nombre ?? "", history.trainer_apellidos ?? "")
                                : null
                        }
                        withoutTrainer={
                            appointments.reading || appointments.failed
                                ? undefined
                                : noTrainerBody(appointments.items.length)
                        }
                        assignLabel={assignLabel}
                        onAssign={onAssign}
                        onRelease={onRelease}
                        disabled={servicePending != null}
                    />
                )}
                {onMove != null ? (
                    <OrgClientCenterCard
                        centerName={history.home_gym_name}
                        onMove={onMove}
                        disabled={servicePending != null}
                    />
                ) : null}
            </div>
            <div className="flex min-w-0 flex-col gap-4 lg:col-start-1 lg:row-start-1">
                <OrgClientFigures history={history} today={today} />
                {filled.map((section) => (
                    <OrgClientHistorySection
                        key={section.id}
                        id={section.id}
                        title={section.title}
                        collapsible={collapsible}
                        open={toggled[section.id] ?? section.openFirst === true}
                        onOpenChange={(open) => setToggled((prev) => ({ ...prev, [section.id]: open }))}
                        summary={section.summary}
                    >
                        {section.content}
                    </OrgClientHistorySection>
                ))}
                {empty.length > 0 ? (
                    <section className={ORG_PORTAL_SECTION}>
                        <dl>
                            {empty.map((section) => (
                                <div key={section.id} className={ORG_CLIENT_HISTORY_EMPTY_ROW}>
                                    <dt className={`${ORG_CLIENT_HISTORY_SECTION_TITLE} shrink-0`}>{section.title}</dt>
                                    <dd className={`${ORG_PORTAL_META} text-right`}>{section.empty}</dd>
                                </div>
                            ))}
                        </dl>
                    </section>
                ) : null}
                {left ? null : service}
            </div>
        </div>
    );
}
