/**
 * BillingWidget — Facturación del dashboard. Aún no hay cobros: estado vacío.
 * Contexto: el endpoint de cifras fijas no se llama desde aquí.
 * Notas: mismo cristal y título que el resto de tarjetas del dashboard.
 */

import React from "react";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import {
    TRAINER_DASHBOARD_COPY,
    TRAINER_DASHBOARD_WIDGET,
    TRAINER_DASHBOARD_WIDGET_EMPTY_INLINE,
    TRAINER_DASHBOARD_WIDGET_HEADER,
    TRAINER_DASHBOARD_WIDGET_TITLE,
} from "@/components/dashboard/trainer/trainerDashboardPresentation";

export const BillingWidget: React.FC = () => {
    return (
        <section className={TRAINER_DASHBOARD_WIDGET} aria-labelledby="trainer-billing-title">
            <NexiaGlassAccentRim />
            <div className={TRAINER_DASHBOARD_WIDGET_HEADER}>
                <h2 id="trainer-billing-title" className={TRAINER_DASHBOARD_WIDGET_TITLE}>
                    {TRAINER_DASHBOARD_COPY.billingTitle}
                </h2>
            </div>
            <p className={TRAINER_DASHBOARD_WIDGET_EMPTY_INLINE}>{TRAINER_DASHBOARD_COPY.billingEmpty}</p>
        </section>
    );
};
