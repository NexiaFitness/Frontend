/**
 * BillingWidget.tsx — Facturación del Inicio. Aún no hay cobros: título y una línea.
 * Contexto: el endpoint de cifras fijas no se llama desde aquí.
 * Notas de mantenimiento: compacta mientras no haya datos; al haberlos, usa TrainerHomeCard.
 * @author Frontend Team
 * @since v6.2.0
 */

import React from "react";
import { TRAINER_DASHBOARD_COPY } from "@/components/dashboard/trainer/trainerDashboardPresentation";
import { TrainerHomeCard } from "./TrainerHomeCard";

export const BillingWidget: React.FC = () => (
    <TrainerHomeCard title={TRAINER_DASHBOARD_COPY.billingTitle} className="gap-0">
        <p className="-mt-1.5 pb-1.5 text-sm text-muted-foreground">{TRAINER_DASHBOARD_COPY.billingEmpty}</p>
    </TrainerHomeCard>
);
