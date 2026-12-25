/**
 * ClientHeader.tsx — Header premium ficha cliente (UX-OVERVIEW v2).
 *
 * Tipografía NEXIA_PORTAL_* (paridad atleta); superficies trainer sin glass.
 * Identidad, preferencias, observaciones y nota rápida. Textos de meta en clientHeaderModel.
 */

import React, { useEffect, useState } from "react";
import { Pencil } from "lucide-react";
import { useClientDetailHomeNavigation } from "@/hooks/clients/useClientDetailHomeNavigation";
import type { Client } from "@nexia/shared/types/client";
import { Button } from "@/components/ui/buttons";
import { Textarea } from "@/components/ui/forms";
import { ClientAvatar } from "@/components/ui/avatar";
import { Breadcrumbs, type BreadcrumbItem } from "@/components/ui/Breadcrumbs";
import { PlatformHeaderBackButton } from "@/components/ui/surface/PlatformHeaderBackButton";
import { NexiaPremiumDivider } from "@/components/ui/surface/NexiaPremiumDivider";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { ClientInboxBell } from "./ClientInboxBell";
import { useIsLgViewport } from "@/hooks/athlete/useIsLgViewport";
import { cn } from "@/lib/utils";
import {
    CLIENT_HEADER_ACTION_BUTTON_MOBILE,
    CLIENT_HEADER_AVATAR_RING,
    CLIENT_HEADER_DESKTOP_ACTIONS_WRAP,
    CLIENT_HEADER_HEADING_BLOCK,
    CLIENT_HEADER_HERO_OUTER,
    CLIENT_HEADER_IDENTITY_BLOCK,
    CLIENT_HEADER_META,
    CLIENT_HEADER_MOBILE_ACTIONS_WRAP,
    CLIENT_HEADER_NAME,
    CLIENT_HEADER_NAME_ROW,
    CLIENT_HEADER_NOTE_BODY,
    CLIENT_HEADER_OBS_QUICK_NOTE,
    CLIENT_HEADER_OBS_DESKTOP_HEADER,
    CLIENT_HEADER_OBS_HEADER,
    CLIENT_HEADER_OBS_TOGGLE,
    CLIENT_HEADER_OBS_TOGGLE_HINT,
    CLIENT_HEADER_OBS_NOTE_ITEM,
    CLIENT_HEADER_OBS_NOTE_LABEL,
    CLIENT_HEADER_OBS_NOTE_LIST,
    CLIENT_HEADER_OBS_EMPTY,
    CLIENT_HEADER_OBS_SHELL,
    CLIENT_HEADER_OBS_SHELL_COMPACT,
    CLIENT_HEADER_OBS_TITLE,
    CLIENT_HEADER_PREF_CELL,
    CLIENT_HEADER_PREF_GRID,
    CLIENT_HEADER_PREF_TOGGLE,
    CLIENT_HEADER_PREF_LABEL,
    CLIENT_HEADER_PREF_VALUE,
    CLIENT_HEADER_QUICK_NOTE_TRIGGER,
    CLIENT_HEADER_SHELL,
    CLIENT_HEADER_SHOW_GENERATE_REPORT,
    NEXIA_PORTAL_GREETING_NAME,
    clientHeaderIdentityHomeClass,
    clientHeaderServiceBadgeClass,
    clientHeaderServiceBadgeLabel,
} from "./clientHeaderPresentation";
import {
    clientHeaderMetaLine,
    clientHeaderPreferences,
} from "./clientHeaderModel";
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
    onQuickNoteDirtyChange?: (dirty: boolean) => void;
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
    onQuickNoteDirtyChange,
}) => {
    const [quickNoteOpen, setQuickNoteOpen] = useState(false);
    const [quickNoteDraft, setQuickNoteDraft] = useState("");
    const [notesOpen, setNotesOpen] = useState(false);
    const [prefsOpen, setPrefsOpen] = useState(false);
    const isLg = useIsLgViewport();
    const notesExpanded = isLg || notesOpen;
    const prefsExpanded = isLg || prefsOpen;
    const quickNoteDirty = quickNoteOpen && quickNoteDraft.trim().length > 0;

    useEffect(() => {
        onQuickNoteDirtyChange?.(quickNoteDirty);
    }, [onQuickNoteDirtyChange, quickNoteDirty]);
    const clientId = clientIdProp ?? client.id;
    const { goToClientHome, isAtClientHome } = useClientDetailHomeNavigation();
    const clientDisplayName = [client.nombre, client.apellidos].filter(Boolean).join(" ").trim();

    const hasAnyNote = Boolean(
        (client.notes_1 ?? "").trim() ||
            (client.notes_2 ?? "").trim() ||
            (client.notes_3 ?? "").trim() ||
            (client.observaciones ?? "").trim(),
    );

    const handleSaveQuickNote = async () => {
        if (!onSaveQuickNote || !quickNoteDraft.trim()) return;
        const ok = await onSaveQuickNote(quickNoteDraft);
        if (ok) {
            setQuickNoteDraft("");
            setQuickNoteOpen(false);
        }
    };

    const serviceBadgeLabel = clientHeaderServiceBadgeLabel(serviceStatus);
    const metaLine = clientHeaderMetaLine(client, serviceStatus, !isLg);
    const preferences = clientHeaderPreferences(client, serviceStatus, !isLg);
    const obsCompactEmpty = !isLg && !hasAnyNote && !notesOpen;

    const headerActions = (
        <>
            {/* De baja la ficha es de lectura: su bandeja no admite acciones y el servidor no la da. */}
            {serviceStatus !== "left" && <ClientInboxBell clientId={clientId} />}
            {CLIENT_HEADER_SHOW_GENERATE_REPORT && (
                <Button variant="outline" size="sm" disabled>
                    Generar Reporte
                </Button>
            )}
            {onEditProfile && (
                <Button
                    variant="ghost-primary"
                    size="sm"
                    className={CLIENT_HEADER_ACTION_BUTTON_MOBILE}
                    onClick={onEditProfile}
                >
                    <Pencil aria-hidden="true" />
                    <span className="sm:inline">Editar Perfil</span>
                </Button>
            )}
        </>
    );

    return (
        <div className={CLIENT_HEADER_SHELL} data-testid="client-header">
            <div className={CLIENT_HEADER_HEADING_BLOCK}>
                {onBack ? (
                    <div className="lg:hidden">
                        <PlatformHeaderBackButton onClick={onBack} />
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
                            </div>
                        </button>
                        <div className={CLIENT_HEADER_DESKTOP_ACTIONS_WRAP}>
                            {headerActions}
                        </div>
                    </div>

                    <p className={CLIENT_HEADER_META}>{metaLine}</p>

                    <div className={CLIENT_HEADER_MOBILE_ACTIONS_WRAP}>{headerActions}</div>
                </div>
            </div>

            <NexiaPremiumDivider className="w-full" />

            {preferences.length > 0 ? (
                <div>
                    <button
                        type="button"
                        className={CLIENT_HEADER_PREF_TOGGLE}
                        aria-expanded={prefsOpen}
                        onClick={() => setPrefsOpen((open) => !open)}
                    >
                        <span className={CLIENT_HEADER_OBS_TITLE}>Preferencias</span>
                        <span className={CLIENT_HEADER_OBS_TOGGLE_HINT}>
                            {prefsOpen ? "Ocultar" : "Ver"}
                        </span>
                    </button>
                    {prefsExpanded ? (
                        <div className={CLIENT_HEADER_PREF_GRID}>
                            {preferences.map((pref) => (
                                <div key={pref.label} className={CLIENT_HEADER_PREF_CELL}>
                                    <span className={CLIENT_HEADER_PREF_LABEL}>{pref.label}</span>
                                    <p className={CLIENT_HEADER_PREF_VALUE}>{pref.value}</p>
                                </div>
                            ))}
                        </div>
                    ) : null}
                </div>
            ) : null}

            <div className={obsCompactEmpty ? CLIENT_HEADER_OBS_SHELL_COMPACT : CLIENT_HEADER_OBS_SHELL}>
                {obsCompactEmpty ? null : <NexiaGlassAccentRim />}
                <button
                    type="button"
                    className={CLIENT_HEADER_OBS_TOGGLE}
                    aria-expanded={notesOpen}
                    onClick={() => setNotesOpen((open) => !open)}
                >
                    <h2 className={CLIENT_HEADER_OBS_TITLE}>Observaciones</h2>
                    <span className={CLIENT_HEADER_OBS_TOGGLE_HINT}>
                        {hasAnyNote ? "Ver notas" : "Sin observaciones"}
                    </span>
                </button>
                <div className={cn(CLIENT_HEADER_OBS_HEADER, CLIENT_HEADER_OBS_DESKTOP_HEADER)}>
                    <h2 className={CLIENT_HEADER_OBS_TITLE}>Observaciones</h2>
                    {onSaveQuickNote && (
                        <button
                            type="button"
                            onClick={() => {
                                setQuickNoteOpen((o) => !o);
                                if (quickNoteOpen) setQuickNoteDraft("");
                            }}
                            className={CLIENT_HEADER_QUICK_NOTE_TRIGGER}
                        >
                            {quickNoteOpen ? "Cerrar" : "+ Añadir nota"}
                        </button>
                    )}
                </div>

                {notesExpanded && onSaveQuickNote && !isLg ? (
                    <button
                        type="button"
                        onClick={() => {
                            setQuickNoteOpen((o) => !o);
                            if (quickNoteOpen) setQuickNoteDraft("");
                        }}
                        className={cn(CLIENT_HEADER_QUICK_NOTE_TRIGGER, "mb-3")}
                    >
                        {quickNoteOpen ? "Cerrar" : "+ Añadir nota"}
                    </button>
                ) : null}

                {notesExpanded && onSaveQuickNote && quickNoteOpen && (
                    <div className={CLIENT_HEADER_OBS_QUICK_NOTE}>
                        <Textarea
                            value={quickNoteDraft}
                            onChange={(e) => setQuickNoteDraft(e.target.value)}
                            placeholder="Escribe la nota…"
                            rows={3}
                            className="text-foreground"
                            disabled={isSavingQuickNote}
                        />
                        <div className="flex flex-wrap gap-2">
                            <Button
                                type="button"
                                size="sm"
                                variant="primary"
                                onClick={handleSaveQuickNote}
                                disabled={isSavingQuickNote || !quickNoteDraft.trim()}
                                isLoading={isSavingQuickNote}
                            >
                                Guardar
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                    setQuickNoteOpen(false);
                                    setQuickNoteDraft("");
                                }}
                                disabled={isSavingQuickNote}
                            >
                                Cancelar
                            </Button>
                        </div>
                    </div>
                )}

                {notesExpanded ? (
                <div className={CLIENT_HEADER_OBS_NOTE_LIST}>
                    {!hasAnyNote && (
                        <p className={CLIENT_HEADER_OBS_EMPTY}>Sin observaciones.</p>
                    )}
                    {client.notes_1?.trim() && (
                        <div className={CLIENT_HEADER_OBS_NOTE_ITEM}>
                            <span className={CLIENT_HEADER_OBS_NOTE_LABEL}>Nota 1</span>
                            <p className={CLIENT_HEADER_NOTE_BODY}>{client.notes_1}</p>
                        </div>
                    )}
                    {client.notes_2?.trim() && (
                        <div className={CLIENT_HEADER_OBS_NOTE_ITEM}>
                            <span className={CLIENT_HEADER_OBS_NOTE_LABEL}>Nota 2</span>
                            <p className={CLIENT_HEADER_NOTE_BODY}>{client.notes_2}</p>
                        </div>
                    )}
                    {client.notes_3?.trim() && (
                        <div className={CLIENT_HEADER_OBS_NOTE_ITEM}>
                            <span className={CLIENT_HEADER_OBS_NOTE_LABEL}>Nota 3</span>
                            <p className={CLIENT_HEADER_NOTE_BODY}>{client.notes_3}</p>
                        </div>
                    )}
                    {client.observaciones?.trim() && (
                        <div className={CLIENT_HEADER_OBS_NOTE_ITEM}>
                            <span className={CLIENT_HEADER_OBS_NOTE_LABEL}>Nota libre</span>
                            <p className={CLIENT_HEADER_NOTE_BODY}>{client.observaciones}</p>
                        </div>
                    )}
                </div>
                ) : null}
            </div>

        </div>
    );
};
