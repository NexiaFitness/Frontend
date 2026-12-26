/**
 * BillingWidget.tsx — Facturación del Inicio. Aún no hay cobros: título y una línea.
 * Contexto: el endpoint de cifras fijas no se llama desde aquí.
 * Notas de mantenimiento: compacta mientras no haya datos; al haberlos, usa TrainerHomeCard.
 * @author Frontend Team
 * @since v6.2.0
 */

import React from "react";
import { TRAINER_DASHBOARD_COPY } from "@/components/dashboard/trainer/trainerDashboardPresentation";
import {
    TRAINER_HOME_BILLING_CARD,
    TRAINER_HOME_BILLING_EMPTY,
} from "@/components/dashboard/trainer/trainerHomePresentation";
import { TrainerHomeCard } from "./TrainerHomeCard";

export const BillingWidget: React.FC = () => (
    <TrainerHomeCard title={TRAINER_DASHBOARD_COPY.billingTitle} className={TRAINER_HOME_BILLING_CARD}>
        <p className={TRAINER_HOME_BILLING_EMPTY}>{TRAINER_DASHBOARD_COPY.billingEmpty}</p>
    </TrainerHomeCard>
);
