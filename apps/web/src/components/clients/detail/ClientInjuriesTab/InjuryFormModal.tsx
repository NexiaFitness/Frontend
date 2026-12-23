/**
 * InjuryFormModal.tsx — Modal para crear/editar lesiones
 *
 * - FormCombobox (dropdown custom con scrollbar-primary) para joints/movements/muscles.
 * - Labels en español (name_es ?? name).
 * - Pain level 1-5 (selector visual pill).
 * - Tokens reutilizables: BaseModal, Input, Textarea, Button, Alert, FormCombobox.
 *
 * El archivo pasa de 400 líneas: el alta y la edición comparten este formulario,
 * y sacar el tope a otro componente dejaría el envío partido.
 * @author Nelson Valero
 * @since v5.7.0
 * @updated v7.0.0 — Rediseño: FormCombobox, name_es, tokens unificados
 */

import React, { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { NexiaPremiumModal } from "@/components/ui/modals";
import type { ComboboxOption } from "@/components/ui/forms";
import { FormCombobox, FormField, Input, Textarea } from "@/components/ui/forms";
import { PLATFORM_FORM_SECTION } from "@/components/ui/forms/platformFormPresentation";

const FORM_VARIANT = "premium" as const;
import { Button } from "@/components/ui/buttons";
import { Alert } from "@/components/ui/feedback/Alert";
import { getMutationErrorMessage } from "@nexia/shared";
import {
    useCreateClientInjuryMutation,
    useUpdateInjuryMutation,
    useGetJointsQuery,
    useGetJointMovementsQuery,
    useGetMusclesQuery,
} from "@nexia/shared/api/injuriesApi";
import type { InjuryWithDetails, PainLevel } from "@nexia/shared/types/injuries";
import {
    AXIAL_CAP_HINT,
    AXIAL_CAP_HINT_CLASS,
    AXIAL_CAP_OPTIONS,
    AXIAL_CAP_UNSET,
    injuryPainChipClassName,
} from "./injuryPresentation";
import { toLocalISO } from "@nexia/shared/utils/periodBlockOverlap";

/** Capitaliza cada palabra y deduplica nombres que solo difieren en casing. */
function dedupeAndCapitalize(
    items: { id: number; name: string; name_es?: string | null }[],
): ComboboxOption[] {
    const capitalize = (s: string) =>
        s
            .split(" ")
            .map((w) => (w.length === 0 ? w : w[0].toUpperCase() + w.slice(1).toLowerCase()))
            .join(" ");

    const seen = new Map<string, ComboboxOption>();
    for (const item of items) {
        const label = capitalize(item.name_es || item.name);
        const key = label.toLowerCase();
        if (!seen.has(key)) {
            seen.set(key, { value: item.id.toString(), label });
        }
    }
    return [...seen.values()];
}

interface InjuryFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    clientId: number;
    injury?: InjuryWithDetails | null;
}

interface FormState {
    joint_id: string;
    painful_movement_id: string;
    affected_muscle_id: string;
    pain_level: PainLevel;
    severity: "mild" | "moderate" | "severe";
    restrictions: string;
    notes: string;
    injury_date: string;
    max_axial_load: string;
}

const PAIN_LEVELS: PainLevel[] = [1, 2, 3, 4, 5];

function painLevelToSeverity(level: PainLevel): "mild" | "moderate" | "severe" {
    if (level <= 2) return "mild";
    if (level === 3) return "moderate";
    return "severe";
}

/** Se calcula al abrir: una pestaña abierta desde ayer no propone la fecha de ayer. */
const initialState = (): FormState => ({
    joint_id: "",
    painful_movement_id: "",
    affected_muscle_id: "",
    pain_level: 3,
    severity: "moderate",
    restrictions: "",
    notes: "",
    injury_date: toLocalISO(new Date()),
    max_axial_load: AXIAL_CAP_UNSET,
});

export const InjuryFormModal: React.FC<InjuryFormModalProps> = ({
    isOpen,
    onClose,
    clientId,
    injury = null,
}) => {
    const isEdit = Boolean(injury);

    const [form, setForm] = useState<FormState>(initialState);

    const { data: joints = [], isLoading: isLoadingJoints } = useGetJointsQuery();
    const { data: muscles = [] } = useGetMusclesQuery(
        form.joint_id ? { jointId: Number(form.joint_id) } : undefined,
        { skip: !form.joint_id },
    );
    const { data: movements = [], isLoading: isLoadingMovements } = useGetJointMovementsQuery(
        form.joint_id ? Number(form.joint_id) : 0,
        { skip: !form.joint_id },
    );

    const [createInjury, { isLoading: isCreating }] = useCreateClientInjuryMutation();
    const [updateInjury, { isLoading: isUpdating }] = useUpdateInjuryMutation();
    const [submitError, setSubmitError] = useState<string | null>(null);

    useEffect(() => {
        if (!isOpen) return;
        if (injury) {
            const restrictionsStr = Array.isArray(injury.restrictions)
                ? injury.restrictions.join("\n")
                : injury.restrictions || "";

            const severity =
                injury.severity && ["mild", "moderate", "severe"].includes(injury.severity)
                    ? injury.severity
                    : "moderate";
            setForm({
                joint_id: String(injury.joint_id),
                painful_movement_id: String(injury.painful_movement_id),
                affected_muscle_id: injury.affected_muscle_id ? String(injury.affected_muscle_id) : "",
                pain_level: injury.pain_level as PainLevel,
                severity,
                restrictions: restrictionsStr,
                notes: injury.notes || "",
                injury_date: (injury.start_date ?? injury.injury_date ?? "")?.split("T")[0] || "",
                max_axial_load: injury.max_axial_load || AXIAL_CAP_UNSET,
            });
        } else {
            setForm(initialState());
        }
        setSubmitError(null);
    }, [injury, isOpen]);

    useEffect(() => {
        if (form.joint_id && !injury) {
            setForm((prev) => ({
                ...prev,
                painful_movement_id: "",
                affected_muscle_id: "",
            }));
        }
    }, [form.joint_id, injury]);

    const isSubmitting = isCreating || isUpdating;

    const handleChange = (key: keyof FormState, value: string | number) => {
        setForm((prev) => ({ ...prev, [key]: value }));
        if (submitError) setSubmitError(null);
    };

    const canSubmit = useMemo(
        () =>
            Boolean(
                form.joint_id && form.painful_movement_id && form.pain_level && form.injury_date,
            ),
        [form.injury_date, form.joint_id, form.pain_level, form.painful_movement_id],
    );

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!canSubmit) return;

        try {
            if (!isEdit) {
                const restrictionsArray = form.restrictions
                    ? form.restrictions.split("\n").filter((r) => r.trim().length > 0)
                    : null;

                await createInjury({
                    clientId,
                    data: {
                        client_id: clientId,
                        joint_id: Number(form.joint_id),
                        painful_movement_id: Number(form.painful_movement_id),
                        affected_muscle_id:
                            form.affected_muscle_id === ""
                                ? undefined
                                : Number(form.affected_muscle_id),
                        pain_level: Number(form.pain_level) as PainLevel,
                        severity: form.severity,
                        restrictions: restrictionsArray,
                        notes: form.notes || undefined,
                        is_active: true,
                        max_axial_load:
                            form.max_axial_load === AXIAL_CAP_UNSET
                                ? null
                                : (form.max_axial_load as "none" | "low" | "medium" | "high"),
                    },
                }).unwrap();
            } else {
                await updateInjury({
                    injuryId: injury!.id,
                    data: {
                        pain_level: Number(form.pain_level) as PainLevel,
                        severity: form.severity,
                        restrictions: form.restrictions
                            ? form.restrictions.split("\n").filter((r) => r.trim().length > 0)
                            : undefined,
                        notes: form.notes || undefined,
                        max_axial_load:
                            form.max_axial_load === AXIAL_CAP_UNSET
                                ? null
                                : (form.max_axial_load as "none" | "low" | "medium" | "high"),
                    },
                }).unwrap();
            }

            onClose();
        } catch (err) {
            setSubmitError(getMutationErrorMessage(err));
        }
    };

    const jointOptions = useMemo(() => dedupeAndCapitalize(joints), [joints]);
    const movementOptions = useMemo(() => dedupeAndCapitalize(movements), [movements]);
    const muscleOptions = useMemo(() => dedupeAndCapitalize(muscles), [muscles]);

    return (
        <NexiaPremiumModal
            isOpen={isOpen}
            onClose={onClose}
            title={isEdit ? "Editar lesión" : "Registrar lesión"}
            description="Completa los datos de la lesión para llevar control y seguimiento."
            maxWidth="lg"
            closeOnBackdrop={!isSubmitting}
            closeOnEsc={!isSubmitting}
            isLoading={isSubmitting}
        >
            <form onSubmit={handleSubmit} className={cn(PLATFORM_FORM_SECTION, "space-y-5")}>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormField label="Articulación" required variant={FORM_VARIANT}>
                        <FormCombobox
                            variant={FORM_VARIANT}
                            value={form.joint_id}
                            onChange={(v) => handleChange("joint_id", v)}
                            options={jointOptions}
                            placeholder={isLoadingJoints ? "Cargando…" : "Seleccionar articulación"}
                            disabled={isSubmitting || isLoadingJoints}
                            size="sm"
                            ariaLabel="Articulación"
                        />
                    </FormField>

                    <FormField label="Movimiento doloroso" required variant={FORM_VARIANT}>
                        <FormCombobox
                            variant={FORM_VARIANT}
                            value={form.painful_movement_id}
                            onChange={(v) => handleChange("painful_movement_id", v)}
                            options={movementOptions}
                            placeholder={
                                !form.joint_id
                                    ? "Selecciona articulación primero"
                                    : isLoadingMovements
                                      ? "Cargando…"
                                      : "Seleccionar movimiento"
                            }
                            disabled={!form.joint_id || isLoadingMovements || isSubmitting}
                            size="sm"
                            ariaLabel="Movimiento doloroso"
                        />
                    </FormField>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormField label="Músculo (opcional)" variant={FORM_VARIANT}>
                        <FormCombobox
                            variant={FORM_VARIANT}
                            value={form.affected_muscle_id}
                            onChange={(v) => handleChange("affected_muscle_id", v)}
                            options={muscleOptions}
                            placeholder={
                                !form.joint_id
                                    ? "Selecciona articulación primero"
                                    : "Seleccionar músculo"
                            }
                            disabled={!form.joint_id || isSubmitting}
                            size="sm"
                            ariaLabel="Músculo"
                        />
                    </FormField>

                    <Input
                        type="date"
                        variant={FORM_VARIANT}
                        label="Fecha de lesión"
                        isRequired
                        value={form.injury_date}
                        onChange={(e) => handleChange("injury_date", e.target.value)}
                        disabled={isSubmitting || isEdit}
                        size="sm"
                    />
                </div>

                {/* Pain level — grid de 5 columnas, ancho completo */}
                <div className="space-y-2">
                    <p className="text-sm font-medium text-foreground">
                        Nivel de dolor <span className="text-muted-foreground">(1-5)</span>
                    </p>
                    <div className="grid grid-cols-5 gap-2">
                        {PAIN_LEVELS.map((level) => {
                            const isSelected = form.pain_level === level;
                            return (
                                <button
                                    key={level}
                                    type="button"
                                    onClick={() => {
                                        handleChange("pain_level", level);
                                        handleChange("severity", painLevelToSeverity(level));
                                    }}
                                    className={`rounded-md border py-1.5 text-sm font-semibold transition-all ${injuryPainChipClassName(level)} ${
                                        isSelected
                                            ? "ring-2 ring-primary ring-offset-1 ring-offset-background"
                                            : "opacity-60 hover:opacity-100"
                                    }`}
                                    aria-pressed={isSelected}
                                    disabled={isSubmitting}
                                >
                                    {level}/5
                                </button>
                            );
                        })}
                    </div>
                </div>

                <FormField label="Tope de carga axial" variant={FORM_VARIANT}>
                    <FormCombobox
                        variant={FORM_VARIANT}
                        options={[...AXIAL_CAP_OPTIONS]}
                        value={form.max_axial_load}
                        onChange={(value) => handleChange("max_axial_load", value)}
                        placeholder="Sin tope"
                        disabled={isSubmitting}
                        size="sm"
                        ariaLabel="Tope de carga axial"
                    />
                </FormField>
                <p className={AXIAL_CAP_HINT_CLASS}>{AXIAL_CAP_HINT}</p>

                {/* Restricciones + Notas */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Textarea
                        variant={FORM_VARIANT}
                        label="Restricciones"
                        value={form.restrictions}
                        onChange={(e) => handleChange("restrictions", e.target.value)}
                        rows={2}
                        placeholder="Ej: Evitar flexión completa…"
                        disabled={isSubmitting}
                        size="sm"
                    />
                    <Textarea
                        variant={FORM_VARIANT}
                        label="Notas"
                        value={form.notes}
                        onChange={(e) => handleChange("notes", e.target.value)}
                        rows={2}
                        placeholder="Notas adicionales."
                        disabled={isSubmitting}
                        size="sm"
                    />
                </div>

                {submitError && <Alert variant="error">{submitError}</Alert>}

                {/* Acciones */}
                <div className="flex flex-col-reverse gap-3 border-t border-border pt-4 sm:flex-row sm:justify-end">
                    <Button
                        type="button"
                        variant="outline-destructive"
                        size="sm"
                        onClick={onClose}
                        disabled={isSubmitting}
                        className="sm:min-w-[100px]"
                    >
                        Cancelar
                    </Button>
                    <Button
                        type="submit"
                        variant="primary"
                        size="sm"
                        disabled={!canSubmit || isSubmitting}
                        isLoading={isSubmitting}
                        className="sm:min-w-[140px]"
                    >
                        {isEdit ? "Guardar cambios" : "Registrar lesión"}
                    </Button>
                </div>
            </form>
        </NexiaPremiumModal>
    );
};
