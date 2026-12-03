/**
 * OrgSettingsView.tsx — Pestañas Empresa y Centros, alta y edición de un centro.
 * Contexto: F1-P5b. La ruta ya está reservada al dueño.
 * Notas de mantenimiento: no hay «Archivar». El número de clientes es el de
 * clientes activos de esa sede.
 * @author Frontend Team
 * @since 2026-12-02
 */

import React, { useMemo } from "react";
import type { OrgGymSummary } from "@nexia/shared";
import { Button } from "@/components/ui/buttons/Button";
import { NexiaEmptyState, ResourceQueryState } from "@/components/ui/feedback";
import { NexiaDataTable, type NexiaDataTableColumn } from "@/components/ui/table";
import { TabsBar } from "@/components/ui/tabs";
import type { OrgQueryStatus } from "@/hooks/organization/useOrgCompany";
import type { OrgSettingsSection } from "@/hooks/organization/useOrgSettings";
import { OrgCompanyForm, type OrgCompanyFormValues } from "./OrgCompanyForm";
import { OrgGymModal, type OrgGymFormValues } from "./OrgGymModal";
import { OrgPortalHeader } from "./OrgPortalHeader";
import {
    ORG_COLUMN_ACTIONS,
    ORG_COLUMN_ADDRESS,
    ORG_COLUMN_CLIENTS,
    ORG_COLUMN_SITE,
    ORG_EMPTY_GYMS_BODY,
    ORG_EMPTY_GYMS_TITLE,
    ORG_GYM_ADD,
    ORG_GYM_EDIT,
    ORG_GYM_ONE_SITE,
    ORG_NO_ADDRESS,
    ORG_PORTAL_INTRO,
    ORG_PORTAL_PAGE,
    ORG_PORTAL_STACK,
    ORG_SETTINGS_CAPTION,
    ORG_SETTINGS_COMPANY_INTRO,
    ORG_SETTINGS_INTRO,
    ORG_SETTINGS_TAB_COMPANY,
    ORG_SETTINGS_TAB_SITES,
    ORG_SETTINGS_TABS_LABEL,
    ORG_SETTINGS_TITLE,
} from "./organizationPortalPresentation";

export interface OrgSettingsViewProps {
    orgId: number | null;
    orgName: string;
    description: string;
    billingEmail: string;
    section: OrgSettingsSection;
    onSection: (section: OrgSettingsSection) => void;
    gyms: OrgGymSummary[];
    status: OrgQueryStatus;
    error: unknown;
    onRetry: () => void;
    onAdd: () => void;
    onEdit: (gym: OrgGymSummary) => void;
    companySending: boolean;
    companyError: string | null;
    onCompanySubmit: (values: OrgCompanyFormValues) => void;
    gymOpen: boolean;
    gymMode: "create" | "edit";
    gymKey: string;
    gymName: string;
    gymAddress: string;
    gymSending: boolean;
    gymError: string | null;
    onGymClose: () => void;
    onGymSubmit: (values: OrgGymFormValues) => void;
}

const SETTINGS_TABS = [
    { id: "empresa", label: ORG_SETTINGS_TAB_COMPANY },
    { id: "centros", label: ORG_SETTINGS_TAB_SITES },
];

export const OrgSettingsView: React.FC<OrgSettingsViewProps> = ({
    orgId,
    orgName,
    description,
    billingEmail,
    section,
    onSection,
    gyms,
    status,
    error,
    onRetry,
    onAdd,
    onEdit,
    companySending,
    companyError,
    onCompanySubmit,
    gymOpen,
    gymMode,
    gymKey,
    gymName,
    gymAddress,
    gymSending,
    gymError,
    onGymClose,
    onGymSubmit,
}) => {
    const columns = useMemo<NexiaDataTableColumn<OrgGymSummary>[]>(
        () => [
            { id: "name", header: ORG_COLUMN_SITE, priority: 1, cell: (gym) => gym.name },
            {
                id: "clients",
                header: ORG_COLUMN_CLIENTS,
                priority: 1,
                cell: (gym) => String(gym.client_count),
            },
            {
                id: "address",
                header: ORG_COLUMN_ADDRESS,
                priority: 2,
                cell: (gym) => gym.address ?? ORG_NO_ADDRESS,
            },
            {
                id: "edit",
                header: ORG_COLUMN_ACTIONS,
                priority: 1,
                cell: (gym) => (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => onEdit(gym)}
                        aria-label={`${ORG_GYM_EDIT} ${gym.name}`}
                    >
                        {ORG_GYM_EDIT}
                    </Button>
                ),
            },
        ],
        [onEdit],
    );
    const ready = status === "ready";
    const sites = section === "centros";

    return (
        <div className={ORG_PORTAL_PAGE}>
            <div className={ORG_PORTAL_STACK}>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <OrgPortalHeader title={ORG_SETTINGS_TITLE} subtitle={orgName} />
                    {sites && ready && gyms.length > 0 ? (
                        <Button type="button" onClick={onAdd}>
                            {ORG_GYM_ADD}
                        </Button>
                    ) : null}
                </div>
                <TabsBar
                    items={SETTINGS_TABS}
                    value={section}
                    onChange={(id) => onSection(id === "centros" ? "centros" : "empresa")}
                    ariaLabel={ORG_SETTINGS_TABS_LABEL}
                />
                <p className={ORG_PORTAL_INTRO}>{sites ? ORG_SETTINGS_INTRO : ORG_SETTINGS_COMPANY_INTRO}</p>
                {sites && ready && gyms.length === 1 ? <p className={ORG_PORTAL_INTRO}>{ORG_GYM_ONE_SITE}</p> : null}
                {sites ? (
                    status === "error" ? (
                        <ResourceQueryState error={error} resource="generic" onRetry={onRetry} />
                    ) : ready && gyms.length === 0 ? (
                        <NexiaEmptyState
                            title={ORG_EMPTY_GYMS_TITLE}
                            description={ORG_EMPTY_GYMS_BODY}
                            action={
                                <Button type="button" onClick={onAdd}>
                                    {ORG_GYM_ADD}
                                </Button>
                            }
                        />
                    ) : (
                        <NexiaDataTable
                            caption={ORG_SETTINGS_CAPTION}
                            columns={columns}
                            rows={ready ? gyms : []}
                            getRowKey={(gym) => String(gym.id)}
                            getRowLabel={(gym) => gym.name}
                            status={status === "loading" ? "loading" : "ready"}
                        />
                    )
                ) : orgId != null ? (
                    <OrgCompanyForm
                        key={orgId}
                        initialName={orgName}
                        initialDescription={description}
                        initialBillingEmail={billingEmail}
                        sending={companySending}
                        error={companyError}
                        onSubmit={onCompanySubmit}
                    />
                ) : null}
            </div>
            <OrgGymModal
                key={gymKey}
                open={gymOpen}
                mode={gymMode}
                initialName={gymName}
                initialAddress={gymAddress}
                sending={gymSending}
                error={gymError}
                onClose={onGymClose}
                onSubmit={onGymSubmit}
            />
        </div>
    );
};
