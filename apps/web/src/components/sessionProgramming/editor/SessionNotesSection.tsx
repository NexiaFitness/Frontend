/**
 * SessionNotesSection.tsx — Notas de la sesión, iguales en Crear y Editar.
 *
 * @author Frontend Team
 * @since 10.4.0
 */

import React from "react";
import { cn } from "@/lib/utils";
import { Textarea } from "@/components/ui/forms";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import {
    SESSION_PROGRAMMING_COPY,
    SESSION_PROGRAMMING_FIELD_LABEL,
    SESSION_PROGRAMMING_NOTES_SECTION,
    SESSION_PROGRAMMING_SECTION_TITLE,
} from "@/components/sessionProgramming/sessionProgrammingPresentation";

export const SessionNotesSection: React.FC<{
    id: string;
    value: string;
    onChange: (value: string) => void;
}> = ({ id, value, onChange }) => (
    <section className={SESSION_PROGRAMMING_NOTES_SECTION}>
        <NexiaGlassAccentRim />
        <h2 className={SESSION_PROGRAMMING_SECTION_TITLE}>{SESSION_PROGRAMMING_COPY.sectionNotes}</h2>
        <label htmlFor={id} className={cn(SESSION_PROGRAMMING_FIELD_LABEL, "sr-only")}>
            Notas de la Sesión
        </label>
        <Textarea
            id={id}
            name="notes"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            rows={3}
            className="mt-1.5"
            placeholder="Instrucciones generales para la sesión..."
        />
    </section>
);
