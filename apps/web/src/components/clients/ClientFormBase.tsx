/**
 * ClientFormBase.tsx — Componente base unificado para formularios de cliente
 *
 * Contexto:
 * - Unifica la UI de ClientOnboarding y ClientEditForm
 * - Usa useClientForm hook para lógica compartida
 * - Renderiza todos los componentes compartidos siempre visibles
 * - Compatible con modo 'create' y 'edit'
 *
 * Arquitectura:
 * - Lógica: useClientForm (packages/shared)
 * - UI: Componentes desde clients/shared/ + FormSection premium
 * - Validaciones: validateClientForm (packages/shared)
 * - En edición bajo lg las secciones se pliegan y Guardar queda fijo sobre la barra.
 *
 * @author Frontend Team
 * @since v4.6.0
 */

import React, { useEffect, useState } from "react";
import { Activity, Ruler, Target, User } from "lucide-react";
import type { ClientFormData, ClientFormErrors } from "@nexia/shared/types/client";
import { useClientForm } from "@nexia/shared/hooks/clients/useClientForm";
import { Button } from "@/components/ui/buttons";
import { FormSection } from "@/components/ui/forms/FormSection";
import { NexiaSectionCard } from "@/components/ui/surface/NexiaSectionCard";
import { DashboardFixedFooter } from "@/components/dashboard/shared";
import { PLATFORM_PAGE_FOOTER_CLEARANCE } from "@/components/ui/surface/platformPremiumPresentation";
import { useIsLgViewport } from "@/hooks/athlete/useIsLgViewport";
import { PersonalInfo } from "./shared/PersonalInfo";
import { PhysicalMetrics } from "./shared/PhysicalMetrics";
import { AnthropometricMetrics } from "./shared/AnthropometricMetrics";
import { TrainingGoals } from "./shared/TrainingGoals";
import { Experience } from "./shared/Experience";
import { HealthInfo } from "./shared/HealthInfo";
import {
    clientFormSectionErrorCount,
    type ClientFormSectionId,
} from "./clientFormSections";

export interface ClientFormBaseProps {
    mode: "create" | "edit";
    initialData: ClientFormData;
    clientId?: number;
    onSubmitSuccess?: () => void;
    onDirtyChange?: (dirty: boolean) => void;
}

const EDIT_SECTIONS: { id: ClientFormSectionId; title: string }[] = [
    { id: "personal", title: "Información Personal" },
    { id: "metrics", title: "Datos Antropométricos" },
    { id: "training", title: "Parámetros de Entrenamiento" },
    { id: "health", title: "Información de Salud" },
];

function openSectionsWithErrors(errors: ClientFormErrors): Record<ClientFormSectionId, boolean> {
    return {
        personal: clientFormSectionErrorCount(errors, "personal") > 0,
        metrics: clientFormSectionErrorCount(errors, "metrics") > 0,
        training: clientFormSectionErrorCount(errors, "training") > 0,
        health: clientFormSectionErrorCount(errors, "health") > 0,
    };
}

const CLIENT_FORM_ERROR_KEYS: (keyof ClientFormErrors)[] = [
    "nombre",
    "apellidos",
    "mail",
    "confirmEmail",
    "telefono",
    "sexo",
    "observaciones",
    "edad",
    "peso",
    "altura",
    "objetivo_entrenamiento",
    "fecha_definicion_objetivo",
    "descripcion_objetivos",
    "experiencia",
    "lesiones_relevantes",
    "frecuencia_semanal",
    "id_passport",
    "birthdate",
    "objective",
    "session_duration",
    "exact_training_frequency",
    "training_days",
];

function errorsFromSubmit(error: unknown): ClientFormErrors {
    if (error == null || typeof error !== "object") return {};
    const record = error as Record<string, unknown>;
    const next: ClientFormErrors = {};
    for (const key of CLIENT_FORM_ERROR_KEYS) {
        const value = record[key];
        if (typeof value === "string") next[key] = value;
    }
    for (const [key, value] of Object.entries(record)) {
        if (typeof value === "string" && key.startsWith("skinfold_")) {
            next[key as keyof ClientFormErrors] = value;
        }
        if (typeof value === "string" && (key.startsWith("girth_") || key.startsWith("diameter_"))) {
            next[key as keyof ClientFormErrors] = value;
        }
    }
    return next;
}

export const ClientFormBase: React.FC<ClientFormBaseProps> = ({
    mode,
    initialData,
    clientId,
    onSubmitSuccess,
    onDirtyChange,
}) => {
    const { formData, errors, updateField, handleSubmit, isSubmitting, isDirty } = useClientForm({
        mode,
        clientId,
        initialData,
    });
    useEffect(() => {
        onDirtyChange?.(isDirty);
    }, [isDirty, onDirtyChange]);
    const isLg = useIsLgViewport();
    const [openSections, setOpenSections] = useState<Record<ClientFormSectionId, boolean>>({
        personal: true,
        metrics: false,
        training: false,
        health: false,
    });

    const onSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const result = await handleSubmit();
        if (result.success && onSubmitSuccess) {
            onSubmitSuccess();
        } else if (!result.success) {
            const failed = openSectionsWithErrors(errorsFromSubmit(result.error));
            setOpenSections((current) => ({
                personal: current.personal || failed.personal,
                metrics: current.metrics || failed.metrics,
                training: current.training || failed.training,
                health: current.health || failed.health,
            }));
        }
    };

    const handleSectionSave = async (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        const result = await handleSubmit();
        if (result.success && onSubmitSuccess) {
            onSubmitSuccess();
        }
    };

    const handleMobileSave = async () => {
        const result = await handleSubmit();
        if (result.success && onSubmitSuccess) {
            onSubmitSuccess();
            return;
        }
        const failed = openSectionsWithErrors(errorsFromSubmit(result.error));
        setOpenSections((current) => {
            const next = {
                personal: current.personal || failed.personal,
                metrics: current.metrics || failed.metrics,
                training: current.training || failed.training,
                health: current.health || failed.health,
            };
            if (!next.personal && !next.metrics && !next.training && !next.health) {
                return { ...current, personal: true };
            }
            return next;
        });
    };

    const saveButton = (label: string) => (
        <Button
            type="button"
            variant="primary"
            size="md"
            onClick={handleSectionSave}
            disabled={isSubmitting}
            isLoading={isSubmitting}
        >
            {isSubmitting ? "Guardando..." : label}
        </Button>
    );

    const stepProps = { formData, errors, updateField };

    if (mode === "create") {
        return (
            <form onSubmit={onSubmit} className="space-y-6">
                <FormSection
                    icon={<User className="h-4 w-4" />}
                    title="Datos personales"
                    eyebrow="Identidad"
                >
                    <PersonalInfo {...stepProps} isEditMode={false} hideHeading />
                </FormSection>

                <FormSection
                    icon={<Ruler className="h-4 w-4" />}
                    title="Métricas físicas"
                    eyebrow="Antropometría"
                >
                    <PhysicalMetrics {...stepProps} />
                </FormSection>

                <FormSection icon={<Ruler className="h-4 w-4" />} title="Antropometría" eyebrow="Medidas">
                    <AnthropometricMetrics {...stepProps} />
                </FormSection>

                <FormSection icon={<Target className="h-4 w-4" />} title="Objetivos" eyebrow="Entrenamiento">
                    <TrainingGoals {...stepProps} />
                </FormSection>

                <FormSection icon={<Target className="h-4 w-4" />} title="Experiencia" eyebrow="Nivel">
                    <Experience {...stepProps} />
                </FormSection>

                <FormSection icon={<Activity className="h-4 w-4" />} title="Salud" eyebrow="Historial">
                    <HealthInfo {...stepProps} />
                </FormSection>

                <div className="flex justify-end pt-2">
                    <Button
                        type="submit"
                        variant="primary"
                        size="md"
                        disabled={isSubmitting}
                        isLoading={isSubmitting}
                    >
                        {isSubmitting ? "Guardando..." : "Crear cliente"}
                    </Button>
                </div>
            </form>
        );
    }

    const personalFields = <PersonalInfo {...stepProps} isEditMode hideHeading />;
    const metricsFields = (
        <>
            <PhysicalMetrics {...stepProps} />
            <AnthropometricMetrics {...stepProps} isEditMode />
        </>
    );
    const trainingFields = (
        <>
            <TrainingGoals {...stepProps} hideHeading />
            <div className="mt-6 border-t border-primary/15 pt-6">
                <Experience {...stepProps} />
            </div>
        </>
    );
    const healthFields = <HealthInfo {...stepProps} />;

    if (!isLg) {
        return (
            <div className={PLATFORM_PAGE_FOOTER_CLEARANCE}>
                <div className="space-y-3">
                    <NexiaSectionCard
                        id="personal-info-heading"
                        title={EDIT_SECTIONS[0].title}
                        open={openSections.personal}
                        onOpenChange={(open) => setOpenSections((current) => ({ ...current, personal: open }))}
                        errorCount={clientFormSectionErrorCount(errors, "personal")}
                    >
                        {personalFields}
                    </NexiaSectionCard>
                    <NexiaSectionCard
                        id="anthropometric-heading"
                        title={EDIT_SECTIONS[1].title}
                        open={openSections.metrics}
                        onOpenChange={(open) => setOpenSections((current) => ({ ...current, metrics: open }))}
                        errorCount={clientFormSectionErrorCount(errors, "metrics")}
                    >
                        {metricsFields}
                    </NexiaSectionCard>
                    <NexiaSectionCard
                        id="training-params-heading"
                        title={EDIT_SECTIONS[2].title}
                        open={openSections.training}
                        onOpenChange={(open) => setOpenSections((current) => ({ ...current, training: open }))}
                        errorCount={clientFormSectionErrorCount(errors, "training")}
                    >
                        {trainingFields}
                    </NexiaSectionCard>
                    <NexiaSectionCard
                        id="health-info-heading"
                        title={EDIT_SECTIONS[3].title}
                        open={openSections.health}
                        onOpenChange={(open) => setOpenSections((current) => ({ ...current, health: open }))}
                        errorCount={clientFormSectionErrorCount(errors, "health")}
                    >
                        {healthFields}
                    </NexiaSectionCard>
                </div>
                <DashboardFixedFooter>
                    <Button
                        type="button"
                        variant="primary"
                        size="md"
                        className="min-h-touch w-full"
                        onClick={handleMobileSave}
                        disabled={isSubmitting}
                        isLoading={isSubmitting}
                    >
                        {isSubmitting ? "Guardando..." : "Guardar cambios"}
                    </Button>
                </DashboardFixedFooter>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <FormSection
                icon={<User className="h-4 w-4" />}
                title="Información Personal"
                eyebrow="Identidad"
                headingId="personal-info-heading"
                footer={saveButton("Guardar cambios")}
            >
                {personalFields}
            </FormSection>

            <FormSection
                icon={<Ruler className="h-4 w-4" />}
                title="Datos Antropométricos"
                eyebrow="Medidas"
                headingId="anthropometric-heading"
                footer={saveButton("Guardar cambios")}
            >
                {metricsFields}
            </FormSection>

            <FormSection
                icon={<Target className="h-4 w-4" />}
                title="Parámetros de Entrenamiento"
                eyebrow="Planificación"
                headingId="training-params-heading"
                footer={saveButton("Guardar cambios")}
            >
                {trainingFields}
            </FormSection>

            <FormSection
                icon={<Activity className="h-4 w-4" />}
                title="Información de Salud"
                eyebrow="Notas clínicas"
                headingId="health-info-heading"
                footer={saveButton("Guardar cambios")}
            >
                {healthFields}
            </FormSection>
        </div>
    );
};
