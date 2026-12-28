/**
 * TemplateSessionDataCard.tsx — Nombre, semana, día, tipo y duración de una sesión de plantilla.
 *
 * Contexto: mismos tokens que SessionDataCard. La plantilla no tiene fecha ni hora.
 */

import { useId, useState, type FC } from "react";
import { cn } from "@/lib/utils";
import { FormCombobox, Input } from "@/components/ui/forms";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import {
    SESSION_PROGRAMMING_FIELD_CONTROL,
    SESSION_PROGRAMMING_FIELD_ERROR,
} from "@/components/sessionProgramming/sessionProgrammingPresentation";
import {
    SESSION_EDITOR_CARD,
    SESSION_EDITOR_COPY,
    SESSION_EDITOR_DATA_GRID,
    SESSION_EDITOR_DATA_GRID_CLOSED,
    SESSION_EDITOR_DATA_GRID_OPEN,
    SESSION_EDITOR_DATA_SUMMARY_LINE,
    SESSION_EDITOR_DATA_SUMMARY_NAME,
    SESSION_EDITOR_DATA_TOGGLE,
    SESSION_EDITOR_DATA_TOGGLE_LABEL,
    SESSION_EDITOR_FIELD,
    SESSION_EDITOR_LABEL,
    SESSION_EDITOR_NAME_CELL,
} from "@/components/sessionProgramming/editor/sessionEditorPresentation";

export interface TemplateSessionForm {
    sessionName: string;
    sessionType: string;
    programWeek: string;
    dayOfWeek: string;
    plannedDuration: string;
}

const DAY_OPTIONS = [
    { value: "1", label: "Lunes" },
    { value: "2", label: "Martes" },
    { value: "3", label: "Miércoles" },
    { value: "4", label: "Jueves" },
    { value: "5", label: "Viernes" },
    { value: "6", label: "Sábado" },
    { value: "7", label: "Domingo" },
];

export const TemplateSessionDataCard: FC<{
    form: TemplateSessionForm;
    types: { value: string; label: string }[];
    nameError?: string;
    onChange: (patch: Partial<TemplateSessionForm>) => void;
}> = ({ form, types, nameError, onChange }) => {
    const id = useId();
    const [isOpen, setIsOpen] = useState(false);
    const hasError = Boolean(nameError);
    const expanded = isOpen || hasError;
    const typeLabel = types.find((type) => type.value === form.sessionType)?.label ?? "";
    const dayLabel = DAY_OPTIONS.find((day) => day.value === form.dayOfWeek)?.label ?? "";

    return (
        <section className={SESSION_EDITOR_CARD} aria-label={SESSION_EDITOR_COPY.dataTitle}>
            <NexiaGlassAccentRim />
            <button
                type="button"
                className={SESSION_EDITOR_DATA_TOGGLE}
                aria-expanded={expanded}
                aria-controls={`${id}-fields`}
                onClick={() => setIsOpen(!expanded)}
            >
                <span className="min-w-0">
                    <span className={SESSION_EDITOR_DATA_SUMMARY_NAME}>
                        {form.sessionName || SESSION_EDITOR_COPY.dataTitle}
                    </span>
                    <span className={SESSION_EDITOR_DATA_SUMMARY_LINE}>
                        {`Semana ${form.programWeek} · ${dayLabel}`}
                        {typeLabel ? ` · ${typeLabel}` : ""}
                        {form.plannedDuration ? ` · ${form.plannedDuration} min` : ""}
                    </span>
                </span>
                <span className={SESSION_EDITOR_DATA_TOGGLE_LABEL}>
                    {expanded ? SESSION_EDITOR_COPY.closeData : SESSION_EDITOR_COPY.openData}
                </span>
            </button>
            <div
                id={`${id}-fields`}
                className={cn(
                    SESSION_EDITOR_DATA_GRID,
                    expanded ? SESSION_EDITOR_DATA_GRID_OPEN : SESSION_EDITOR_DATA_GRID_CLOSED,
                )}
            >
                <div className={SESSION_EDITOR_NAME_CELL}>
                    <label htmlFor={`${id}-name`} className={SESSION_EDITOR_LABEL}>
                        {SESSION_EDITOR_COPY.name}
                    </label>
                    <Input
                        id={`${id}-name`}
                        value={form.sessionName}
                        onChange={(event) => onChange({ sessionName: event.target.value })}
                        className={cn(SESSION_PROGRAMMING_FIELD_CONTROL, SESSION_EDITOR_FIELD)}
                    />
                    {nameError ? (
                        <p className={SESSION_PROGRAMMING_FIELD_ERROR}>{nameError}</p>
                    ) : null}
                </div>
                <div className="min-w-0">
                    <label htmlFor={`${id}-week`} className={SESSION_EDITOR_LABEL}>
                        Semana
                    </label>
                    <Input
                        id={`${id}-week`}
                        type="number"
                        min={1}
                        value={form.programWeek}
                        onChange={(event) => onChange({ programWeek: event.target.value })}
                        className={cn(SESSION_PROGRAMMING_FIELD_CONTROL, SESSION_EDITOR_FIELD)}
                    />
                </div>
                <div className="min-w-0">
                    <label htmlFor={`${id}-day`} className={SESSION_EDITOR_LABEL}>
                        Día
                    </label>
                    <div className={SESSION_PROGRAMMING_FIELD_CONTROL}>
                        <FormCombobox
                            id={`${id}-day`}
                            value={form.dayOfWeek}
                            onChange={(dayOfWeek) => onChange({ dayOfWeek })}
                            options={DAY_OPTIONS}
                            ariaLabel="Día de la semana"
                        />
                    </div>
                </div>
                <div className="min-w-0">
                    <label htmlFor={`${id}-type`} className={SESSION_EDITOR_LABEL}>
                        {SESSION_EDITOR_COPY.type}
                    </label>
                    <div className={SESSION_PROGRAMMING_FIELD_CONTROL}>
                        <FormCombobox
                            id={`${id}-type`}
                            value={form.sessionType}
                            onChange={(sessionType) => onChange({ sessionType })}
                            options={types}
                            ariaLabel="Tipo de sesión"
                        />
                    </div>
                </div>
                <div className="min-w-0">
                    <label htmlFor={`${id}-duration`} className={SESSION_EDITOR_LABEL}>
                        {SESSION_EDITOR_COPY.duration}
                    </label>
                    <Input
                        id={`${id}-duration`}
                        type="number"
                        value={form.plannedDuration}
                        onChange={(event) => onChange({ plannedDuration: event.target.value })}
                        placeholder="60"
                        className={cn(SESSION_PROGRAMMING_FIELD_CONTROL, SESSION_EDITOR_FIELD)}
                    />
                </div>
            </div>
        </section>
    );
};
