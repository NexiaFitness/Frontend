/**
 * SessionMadridTimeField — hora opcional de sesión con validación civil Europe/Madrid (I17).
 *
 * @author Frontend Team
 * @since 2026-10-06
 */

import React from "react";
import { TimePickerButton } from "@/components/ui/forms";
import { madridTrainerTimeError } from "@nexia/shared/utils/athlete/athleteCalendarUtils";
import {
    SESSION_PROGRAMMING_FIELD_CONTROL,
    SESSION_PROGRAMMING_FIELD_ERROR,
} from "@/components/sessionProgramming/sessionProgrammingPresentation";
import { SESSION_EDITOR_COPY, SESSION_EDITOR_LABEL } from "@/components/sessionProgramming/editor/sessionEditorPresentation";

export interface SessionMadridTimeFieldProps {
    dateKey: string;
    value: string;
    onChange: (value: string) => void;
}

export const SessionMadridTimeField: React.FC<SessionMadridTimeFieldProps> = ({
    dateKey,
    value,
    onChange,
}) => {
    const error = value ? madridTrainerTimeError(dateKey, value) : null;
    return (
        <div className="min-w-0">
            <span className={SESSION_EDITOR_LABEL}>Hora (opcional)</span>
            <div className={SESSION_PROGRAMMING_FIELD_CONTROL}>
                <TimePickerButton
                    label={SESSION_EDITOR_COPY.noTime}
                    value={value}
                    onChange={onChange}
                    aria-label="Hora de la sesión"
                />
                {value ? (
                    <button
                        type="button"
                        className="min-h-touch text-xs text-muted-foreground underline-offset-2 hover:underline sm:mt-1 sm:min-h-0"
                        onClick={() => onChange("")}
                    >
                        Quitar hora
                    </button>
                ) : null}
            </div>
            {error ? (
                <p className={SESSION_PROGRAMMING_FIELD_ERROR} role="alert">
                    {error}
                </p>
            ) : null}
        </div>
    );
};
