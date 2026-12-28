/**
 * SessionNotesSection.tsx — Notas de la sesión, iguales en Crear y Editar.
 *
 * @author Frontend Team
 * @since 10.4.0
 */

import React from "react";
import { Textarea } from "@/components/ui/forms";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import {
    SESSION_PROGRAMMING_COPY,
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
        <label htmlFor={id} className={SESSION_PROGRAMMING_SECTION_TITLE}>
            {SESSION_PROGRAMMING_COPY.sectionNotes}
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
