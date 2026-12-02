/**
 * OrgSettingsView.tsx — Nombre de la empresa y el listado de centros.
 * Contexto: F1-P5b. Solo lectura. La ruta ya está reservada al dueño.
 * Notas de mantenimiento: no hay alta ni archivo. Esos formularios no son este corte.
 * @author Frontend Team
 * @since 2026-12-02
 */

import React, { useMemo } from "react";
import type { OrgGymSummary } from "@nexia/shared";
import { NexiaEmptyState, ResourceQueryState } from "@/components/ui/feedback";
import { NexiaDataTable, type NexiaDataTableColumn } from "@/components/ui/table";
import type { OrgQueryStatus } from "@/hooks/organization/useOrgCompany";
import { OrgPortalHeader } from "./OrgPortalHeader";
import {
    ORG_COLUMN_ADDRESS,
    ORG_COLUMN_SITE,
    ORG_EMPTY_GYMS_BODY,
    ORG_EMPTY_GYMS_TITLE,
    ORG_NO_ADDRESS,
    ORG_PORTAL_INTRO,
    ORG_PORTAL_PAGE,
    ORG_PORTAL_STACK,
    ORG_SETTINGS_CAPTION,
    ORG_SETTINGS_INTRO,
    ORG_SETTINGS_TITLE,
} from "./organizationPortalPresentation";

export interface OrgSettingsViewProps {
    orgName: string;
    gyms: OrgGymSummary[];
    status: OrgQueryStatus;
    error: unknown;
    onRetry: () => void;
}

export const OrgSettingsView: React.FC<OrgSettingsViewProps> = ({ orgName, gyms, status, error, onRetry }) => {
    const columns = useMemo<NexiaDataTableColumn<OrgGymSummary>[]>(
        () => [
            { id: "name", header: ORG_COLUMN_SITE, priority: 1, cell: (gym) => gym.name },
            {
                id: "address",
                header: ORG_COLUMN_ADDRESS,
                priority: 2,
                cell: (gym) => gym.address ?? ORG_NO_ADDRESS,
            },
        ],
        [],
    );

    return (
        <div className={ORG_PORTAL_PAGE}>
            <div className={ORG_PORTAL_STACK}>
                <OrgPortalHeader title={ORG_SETTINGS_TITLE} subtitle={orgName} />
                <p className={ORG_PORTAL_INTRO}>{ORG_SETTINGS_INTRO}</p>
                {status === "error" ? (
                    <ResourceQueryState error={error} resource="generic" onRetry={onRetry} />
                ) : status === "ready" && gyms.length === 0 ? (
                    <NexiaEmptyState title={ORG_EMPTY_GYMS_TITLE} description={ORG_EMPTY_GYMS_BODY} />
                ) : (
                    <NexiaDataTable
                        caption={ORG_SETTINGS_CAPTION}
                        columns={columns}
                        rows={status === "ready" ? gyms : []}
                        getRowKey={(gym) => String(gym.id)}
                        getRowLabel={(gym) => gym.name}
                        status={status === "loading" ? "loading" : "ready"}
                    />
                )}
            </div>
        </div>
    );
};
