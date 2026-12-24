/**
 * OrgPortalHeader.tsx — Ceja y título de las pantallas del portal (N2B).
 *
 * Contexto: modo empresa = ceja «Empresa»; modo centro = ceja = nombre del centro.
 * Notas de mantenimiento: el h1 es la sección (Inicio, Clientes, Equipo). Con acción al lado es también
 * donde va el foco si desaparece el botón que lo tenía (useFocusHome).
 *
 * @author Frontend Team
 * @since 2026-12-02
 */

import React from "react";
import { cn } from "@/lib/utils";
import { PageTitle } from "@/components/dashboard/shared/PageTitle";
import { NEXIA_FOCUS_HOME } from "@/components/ui/surface/layerPresentation";
import { TYPOGRAPHY } from "@/utils/typography";
import {
    ORG_PORTAL_EYEBROW,
    ORG_PORTAL_EYEBROW_LABEL,
    ORG_PORTAL_TITLE,
} from "./organizationPortalPresentation";

export interface OrgPortalHeaderProps {
    /** Sección visible: Inicio, Clientes, Equipo, Ajustes… */
    title: string;
    /** Ceja superior; en centro = nombre del centro. */
    eyebrow?: string;
    subtitle?: string;
    /** Enlace de la misma línea que el título. Solo Inicio lo usa. */
    action?: React.ReactNode;
    /** Línea pegada al subtítulo. Estadísticas la usa para Hoy. */
    note?: string;
}

export const OrgPortalHeader: React.FC<OrgPortalHeaderProps> = ({
    title,
    eyebrow = ORG_PORTAL_EYEBROW_LABEL,
    subtitle,
    action,
    note,
}) => (
    <header>
        <p className={ORG_PORTAL_EYEBROW}>{eyebrow}</p>
        {action != null ? (
            <div className={ORG_PORTAL_TITLE}>
                <div className="flex items-baseline justify-between gap-3">
                    <h1
                        data-focus-home
                        tabIndex={-1}
                        className={cn(TYPOGRAPHY.pageTitle, NEXIA_FOCUS_HOME, "min-w-0 text-foreground")}
                    >
                        {title}
                    </h1>
                    {action}
                </div>
                {subtitle != null && subtitle !== "" ? (
                    <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
                ) : null}
                {note != null && note !== "" ? (
                    <p className="mt-1 text-sm text-muted-foreground">{note}</p>
                ) : null}
            </div>
        ) : (
            <div className={ORG_PORTAL_TITLE}>
                <PageTitle title={title} subtitle={subtitle} />
                {note != null && note !== "" ? (
                    <p className="mt-1 text-sm text-muted-foreground">{note}</p>
                ) : null}
            </div>
        )}
    </header>
);