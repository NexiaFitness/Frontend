/**
 * TrainerOrCompanyHome.tsx — Índice /dashboard del entrenador o de la empresa.
 * Contexto: F1-P5b. El registro y el login dejan al usuario en /dashboard.
 * Si la org activa es una empresa y el puesto es de dirección, esa casa es el
 * portal. Si no queda ninguna empresa ni Mi espacio, hay una frase.
 * Notas de mantenimiento: la decisión está en resolveTrainerHomeEntry.
 * @author Frontend Team
 * @since 2026-12-02
 */

import React from "react";
import { Navigate } from "react-router-dom";
import { lazyWithRetry } from "@/lib/lazyWithRetry";
import { NexiaSkeletonCard } from "@/components/ui/skeleton";
import { ResourceQueryState } from "@/components/ui/feedback";
import { useTrainerHomeEntry } from "@/hooks/organization/useTrainerHomeEntry";
import { ORG_PORTAL_PAGE } from "./organizationPortalPresentation";

const TrainerDashboard = lazyWithRetry(() =>
    import("@/pages/dashboard/trainer/TrainerDashboard").then((module) => ({
        default: module.TrainerDashboard,
    })),
);

export const TrainerOrCompanyHome: React.FC = () => {
    const home = useTrainerHomeEntry();

    if (home.view === "portal") {
        return <Navigate to="/dashboard/org" replace />;
    }
    if (home.view === "error") {
        return (
            <div className={ORG_PORTAL_PAGE}>
                <ResourceQueryState error={home.error} resource="generic" onRetry={home.retry} />
            </div>
        );
    }
    if (home.view === "loading") {
        return (
            <div className={ORG_PORTAL_PAGE}>
                <NexiaSkeletonCard />
            </div>
        );
    }
    if (home.view === "sentence") {
        return (
            <div className={ORG_PORTAL_PAGE}>
                <p className="text-sm text-foreground">{home.message}</p>
            </div>
        );
    }
    return <TrainerDashboard />;
};
