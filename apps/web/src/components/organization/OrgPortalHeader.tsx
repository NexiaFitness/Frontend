/**
 * OrgPortalHeader.tsx — Ceja y título de las pantallas del portal (N2B).
 *
 * Contexto: modo empresa = ceja «Empresa»; modo centro = ceja = nombre del centro.
 * Notas de mantenimiento: el h1 es la sección (Inicio, Clientes, Equipo).
 *
 * @author Frontend Team
 * @since 2026-12-02
 */

import React from "react";
import { PageTitle } from "@/components/dashboard/shared/PageTitle";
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
}

export const OrgPortalHeader: React.FC<OrgPortalHeaderProps> = ({
    title,
    eyebrow = ORG_PORTAL_EYEBROW_LABEL,
    subtitle,
}) => (
    <header>
        <p className={ORG_PORTAL_EYEBROW}>{eyebrow}</p>
        <PageTitle title={title} subtitle={subtitle} className={ORG_PORTAL_TITLE} />
    </header>
);