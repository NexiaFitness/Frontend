/**
 * OrgPortalHeader.tsx — Ceja «Empresa» y título de las pantallas del portal.
 * Contexto: F1-P5b. El h1 lo pone PageTitle, con el tipo de la plataforma.
 * Notas de mantenimiento: el subtítulo es el nombre de la empresa o el recuento.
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

export const OrgPortalHeader: React.FC<{ title: string; subtitle?: string }> = ({ title, subtitle }) => (
    <header>
        <p className={ORG_PORTAL_EYEBROW}>{ORG_PORTAL_EYEBROW_LABEL}</p>
        <PageTitle title={title} subtitle={subtitle} className={ORG_PORTAL_TITLE} />
    </header>
);
