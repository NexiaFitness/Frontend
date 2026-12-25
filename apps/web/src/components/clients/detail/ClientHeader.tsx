/**
 * ClientHeader.tsx — Header premium ficha cliente (UX-OVERVIEW v2).
 *
 * Tipografía NEXIA_PORTAL_* (paridad atleta); superficies trainer sin glass.
 * Bajo lg: Volver, bandeja y editar en una fila; avatar, nombre y meta debajo.
 * Preferencias y observaciones viven en Resumen bajo lg y en esta cabecera desde lg.
 */

import React from "react";
import { Pencil } from "lucide-react";
import { useClientDetailHomeNavigation } from "@/hooks/clients/useClientDetailHomeNavigation";
import type { Client } from "@nexia/shared/types/client";
import { Button } from "@/components/ui/buttons";
import { ClientAvatar } from "@/components/ui/avatar";
import { Breadcrumbs, type BreadcrumbItem } from "@/components/ui/Breadcrumbs";
import { PlatformHeaderBackButton } from "@/components/ui/surface/PlatformHeaderBackButton";
import { NexiaPremiumDivider } from "@/components/ui/surface/NexiaPremiumDivider";
import { ClientInboxBell } from "./ClientInboxBell";
import { ClientFileObservations } from "./ClientFileObservations";
import { ClientFilePreferences } from "./ClientFilePreferences";
import { useIsLgViewport } from "@/hooks/athlete/useIsLgViewport";
import { cn } from "@/lib/utils";
import {
    CLIENT_HEADER_AVATAR_RING,
    CLIENT_HEADER_DESKTOP_ACTIONS_WRAP,
    CLIENT_HEADER_DESKTOP_PROFILE,
    CLIENT_HEADER_EDIT_ICON_BUTTON,
    CLIENT_HEADER_EDIT_LABELED_BUTTON,
    CLIENT_HEADER_HEADING_BLOCK,
    CLIENT_HEADER_HERO_OUTER,
    CLIENT_HEADER_IDENTITY_BLOCK,
    CLIENT_HEADER_META,
    CLIENT_HEADER_MOBILE_TOOLBAR,
    CLIENT_HEADER_MOBILE_TOOLBAR_ACTIONS,
    CLIENT_HEADER_NAME,
    CLIENT_HEADER_NAME_ROW,
    CLIENT_HEADER_SHELL,
    CLIENT_HEADER_SHOW_GENERATE_REPORT,
    NEXIA_PORTAL_GREETING_NAME,
    clientHeaderIdentityHomeClass,
    clientHeaderServiceBadgeClass,
    clientHeaderServiceBadgeLabel,
} from "./clientHeaderPresentation";
import { clientHeaderMetaLine } from "./clientHeaderModel";
import type { ServiceStatus } from "@nexia/shared/types/clientRelationship";

interface ClientHeaderProps {
    client: Client;
    clientId?: number;
    serviceStatus?: ServiceStatus;
    onEditProfile?: () => void;
    breadcrumbItems?: BreadcrumbItem[];
    onSaveQuickNote?: (text: string) => Promise<boolean>;
    isSavingQuickNote?: boolean;
    onBack?: () => void;
    quickNoteOpen: boolean;
    quickNoteDraft: string;
    onQuickNoteDraftChange: (text: string) => void;
    onToggleQuickNote: () => void;
    onCloseQuickNote: () => void;
}

export const ClientHeader: React.FC<ClientHeaderProps> = ({
    client,
    clientId: clientIdProp,
    serviceStatus,
    onEditProfile,
    breadcrumbItems,
    onSaveQuickNote,
    isSavingQuickNote = false,
    onBack,
    quickNoteOpen,
    quickNoteDraft,
    onQuickNoteDraftChange,
    onToggleQuickNote,
    onCloseQuickNote,
}) => {
    const isLg = useIsLgViewport();
    const clientId = clientIdProp ?? client.id;
    const { goToClientHome, isAtClientHome } = useClientDetailHomeNavigation();
    const clientDisplayName = [client.nombre, client.apellidos].filter(Boolean).join(" ").trim();
    const serviceBadgeLabel = clientHeaderServiceBadgeLabel(serviceStatus);
    const metaLine = clientHeaderMetaLine(client, serviceStatus, !isLg);

    const inbox =
        serviceStatus !== "left" ? <ClientInboxBell clientId={clientId} /> : null;

    const editButton = onEditProfile ? (
        <Button
            variant="ghost-primary"
            size="sm"
            className={isLg ? CLIENT_HEADER_EDIT_LABELED_BUTTON : CLIENT_HEADER_EDIT_ICON_BUTTON}
            onClick={onEditProfile}
            aria-label={isLg ? undefined : "Editar perfil"}
        >
            <Pencil aria-hidden="true" />
            {isLg ? <span>Editar Perfil</span> : null}
        </Button>
    ) : null;

    return (
        <div className={CLIENT_HEADER_SHELL} data-testid="client-header">
            <div className={CLIENT_HEADER_HEADING_BLOCK}>
                {!isLg && (onBack || inbox || editButton) ? (
                    <div className={CLIENT_HEADER_MOBILE_TOOLBAR}>
                        {onBack ? <PlatformHeaderBackButton onClick={onBack} /> : <span />}
                        <div className={CLIENT_HEADER_MOBILE_TOOLBAR_ACTIONS}>
                            {inbox}
                            {editButton}
                        </div>
                    </div>
                ) : null}
                {breadcrumbItems && breadcrumbItems.length > 0 ? (
                    <Breadcrumbs items={breadcrumbItems} />
                ) : null}

                <div className={CLIENT_HEADER_HERO_OUTER}>
                    <div className={CLIENT_HEADER_NAME_ROW}>
                        <button
                            type="button"
                            onClick={goToClientHome}
                            className={clientHeaderIdentityHomeClass(isAtClientHome)}
                            aria-label={
                                isAtClientHome
                                    ? `Resumen de ${clientDisplayName || "cliente"}`
                                    : `Ir al resumen de ${clientDisplayName || "cliente"}`
                            }
                            aria-current={isAtClientHome ? "page" : undefined}
                        >
                            <span className={CLIENT_HEADER_AVATAR_RING}>
                                <ClientAvatar
                                    clientId={client.id}
                                    nombre={client.nombre}
                                    apellidos={client.apellidos}
                                    size="lg"
                                />
                            </span>
                            <div className={CLIENT_HEADER_IDENTITY_BLOCK}>
                                <div className="flex min-w-0 flex-wrap items-center gap-2">
                                    <h1 className={cn(CLIENT_HEADER_NAME, "min-w-0")}>
                                        <span className={NEXIA_PORTAL_GREETING_NAME}>
                                            {client.nombre}
                                        </span>
                                        {client.apellidos ? ` ${client.apellidos}` : ""}
                                    </h1>
                                    {serviceBadgeLabel && serviceStatus ? (
                                        <span
                                            className={clientHeaderServiceBadgeClass(serviceStatus)}
                                            data-testid="client-header-service-badge"
                                        >
                                            {serviceBadgeLabel}
                                        </span>
                                    ) : null}
                                </div>
                                <p className={CLIENT_HEADER_META}>{metaLine}</p>
                            </div>
                        </button>
                        {isLg ? (
                            <div className={CLIENT_HEADER_DESKTOP_ACTIONS_WRAP}>
                                {inbox}
                                {CLIENT_HEADER_SHOW_GENERATE_REPORT && (
                                    <Button variant="outline" size="sm" disabled>
                                        Generar Reporte
                                    </Button>
                                )}
                                {editButton}
                            </div>
                        ) : null}
                    </div>
                </div>
            </div>

            {isLg ? (
                <div className={CLIENT_HEADER_DESKTOP_PROFILE}>
                    <NexiaPremiumDivider className="w-full" />
                    <ClientFilePreferences
                        client={client}
                        serviceStatus={serviceStatus}
                        compact={false}
                    />
                    <ClientFileObservations
                        client={client}
                        compact={false}
                        onSaveQuickNote={onSaveQuickNote}
                        isSavingQuickNote={isSavingQuickNote}
                        quickNoteOpen={quickNoteOpen}
                        quickNoteDraft={quickNoteDraft}
                        onQuickNoteDraftChange={onQuickNoteDraftChange}
                        onToggleQuickNote={onToggleQuickNote}
                        onCloseQuickNote={onCloseQuickNote}
                    />
                </div>
            ) : null}
        </div>
    );
};
