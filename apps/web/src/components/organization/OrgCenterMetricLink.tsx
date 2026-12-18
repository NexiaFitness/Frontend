/**
 * OrgCenterMetricLink.tsx — Cifra operativa enlazada a Clientes filtrados (C8).
 */

import React from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { orgCompanyClientsFilteredPath } from "./orgCentersPresentation";

export interface OrgCenterMetricLinkProps {
    gymId: number | null;
    vista: "atencion" | "sin-entrenador" | "sin-entrenar-14d";
    count: number;
    label: string;
    className: string;
}

export function OrgCenterMetricLink({
    gymId,
    vista,
    count,
    label,
    className,
}: OrgCenterMetricLinkProps): React.ReactNode {
    if (gymId == null || count <= 0) {
        return <span className={className}>{label}</span>;
    }
    return (
        <Link
            to={orgCompanyClientsFilteredPath({ vista, centro: gymId })}
            className={cn("font-medium text-primary hover:underline", className)}
        >
            {label}
        </Link>
    );
}