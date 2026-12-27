/**
 * SessionDataCard.tsx — Nombre, fecha, hora, tipo y duración, iguales en Crear y Editar.
 *
 * Contexto: una fila en escritorio, dos en tableta y, en móvil, un resumen que se abre con «Editar».
 * Notas de mantenimiento: con un error en un campo la tarjeta se abre sola; un fallo escondido
 * dejaría al entrenador sin saber por qué no guarda.
 *
 * @author Frontend Team
 * @since 10.4.0
 */

import React, { useId, useState } from "react";
import { madridTrainerTimeError } from "@nexia/shared/utils/athlete/athleteCalendarUtils";
import { cn } from "@/lib/utils";
import { DatePickerButton, FormCombobox, Input } from "@/components/ui/forms";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { SessionMadridTimeField } from "@/components/sessionProgramming/SessionMadridTimeField";
import {
    SESSION_PROGRAMMING_FIELD_CONTROL,
    SESSION_PROGRAMMING_FIELD_ERROR,
} from "@/components/sessionProgramming/sessionProgrammingPresentation";
import {
    buildDataSummary,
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
} from "./sessionEditorPresentation";
import type { SessionEditorForm } from "./sessionEditorTypes";

export interface SessionDataCardProps {
    form: SessionEditorForm;
    types: { value: string; label: string }[];
    errors: { sessionName?: string; sessionDate?: string; sessionType?: string };
    onChange: (patch: Partial<SessionEditorForm>) => void;
    /** El nombre deja de ser automático cuando lo escribe el entrenador. */
    onNameChange: (name: string) => void;
}

const FieldError: React.FC<{ text?: string }> = ({ text }) =>
    text ? <p className={SESSION_PROGRAMMING_FIELD_ERROR}>{text}</p> : null;

export const SessionDataCard: React.FC<SessionDataCardProps> = ({
    form,
    types,
    errors,
    onChange,
    onNameChange,
}) => {
    const id = useId();
    const [isOpen, setIsOpen] = useState(false);
    const timeError = form.sessionTime
        ? madridTrainerTimeError(form.sessionDate, form.sessionTime)
        : null;
    const hasError = Boolean(errors.sessionName || errors.sessionDate || errors.sessionType || timeError);
    const expanded = isOpen || hasError;
    const typeLabel = types.find((type) => type.value === form.sessionType)?.label ?? "";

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
                        {buildDataSummary(form.sessionDate, form.sessionTime, typeLabel, form.plannedDuration)}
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
                        name="sessionName"
                        type="text"
                        value={form.sessionName}
                        onChange={(event) => onNameChange(event.target.value)}
                        placeholder={SESSION_EDITOR_COPY.namePlaceholder}
                        className={cn(SESSION_PROGRAMMING_FIELD_CONTROL, SESSION_EDITOR_FIELD)}
                    />
                    <FieldError text={errors.sessionName} />
                </div>
                <div className="min-w-0">
                    <label htmlFor={`${id}-date`} className={SESSION_EDITOR_LABEL}>
                        {SESSION_EDITOR_COPY.date}
                    </label>
                    <div className={SESSION_PROGRAMMING_FIELD_CONTROL}>
                        <DatePickerButton
                            id={`${id}-date`}
                            label="Seleccionar fecha"
                            value={form.sessionDate}
                            onChange={(sessionDate) => onChange({ sessionDate })}
                            variant="form"
                        />
                    </div>
                    <FieldError text={errors.sessionDate} />
                </div>
                <SessionMadridTimeField
                    dateKey={form.sessionDate}
                    value={form.sessionTime}
                    onChange={(sessionTime) => onChange({ sessionTime })}
                />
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
                            placeholder="Selecciona tipo"
                            ariaLabel="Tipo de sesión"
                        />
                    </div>
                    <FieldError text={errors.sessionType} />
                </div>
                <div className="min-w-0">
                    <label htmlFor={`${id}-duration`} className={SESSION_EDITOR_LABEL}>
                        {SESSION_EDITOR_COPY.duration}
                    </label>
                    <Input
                        id={`${id}-duration`}
                        name="plannedDuration"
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
