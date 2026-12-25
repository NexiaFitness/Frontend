/**
 * ClientFilePreferences.tsx — Preferencias del cliente en cabecera (lg) o en Resumen (bajo lg).
 * Contexto: ClientHeader y ClientOverviewTab. Los textos salen de clientHeaderModel.
 * Bajo lg la fila se pliega y el resumen muestra objetivo y días; el dato no desaparece.
 *
 * @author Frontend Team
 * @since 2026-12-25
 */

import React, { useState } from "react";
import type { Client } from "@nexia/shared/types/client";
import type { ServiceStatus } from "@nexia/shared/types/clientRelationship";
import {
    clientHeaderPreferenceSummary,
    clientHeaderPreferences,
} from "./clientHeaderModel";
import {
    CLIENT_HEADER_OBS_TITLE,
    CLIENT_HEADER_PREF_CELL,
    CLIENT_HEADER_PREF_GRID,
    CLIENT_HEADER_PREF_LABEL,
    CLIENT_HEADER_PREF_SUMMARY,
    CLIENT_HEADER_PREF_TOGGLE,
    CLIENT_HEADER_PREF_VALUE,
} from "./clientHeaderPresentation";

interface ClientFilePreferencesProps {
    client: Client;
    serviceStatus?: ServiceStatus;
    compact: boolean;
}

export const ClientFilePreferences: React.FC<ClientFilePreferencesProps> = ({
    client,
    serviceStatus,
    compact,
}) => {
    const [open, setOpen] = useState(false);
    const preferences = clientHeaderPreferences(client, serviceStatus, compact);
    if (preferences.length === 0) return null;

    const expanded = !compact || open;
    const summary = clientHeaderPreferenceSummary(preferences);

    return (
        <div>
            {compact ? (
                <button
                    type="button"
                    className={CLIENT_HEADER_PREF_TOGGLE}
                    aria-expanded={open}
                    onClick={() => setOpen((value) => !value)}
                >
                    <span className={CLIENT_HEADER_OBS_TITLE}>Preferencias</span>
                    <span className={CLIENT_HEADER_PREF_SUMMARY}>
                        {open ? "Ocultar" : summary || "Ver"}
                    </span>
                </button>
            ) : null}
            {expanded ? (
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
    );
};
