/**
 * AppointmentHourEditor.tsx — Día y hora nuevos de una cita, dentro de su fila.
 * Contexto: la duración no cambia, así que solo se pide cuándo empieza.
 * Notas de mantenimiento: se monta al pulsar «Cambiar hora», con el foco en el día. No abre otro
 * modal. Si el servidor no acepta la hora, sigue abierto y la fila dice por qué.
 * @author Frontend Team
 * @since 9.2.0
 */

import React, { useEffect, useRef, useState } from "react";
import {
    appointmentDay,
    appointmentHour,
    appointmentHours,
    type FutureAppointment,
} from "@nexia/shared";
import { madridTodayDateKey } from "@nexia/shared/utils/athlete/athleteCalendarUtils";
import { Button } from "@/components/ui/buttons/Button";
import { DatePickerButton, FormSelect } from "@/components/ui/forms";
import {
    APPOINTMENT_BACK,
    APPOINTMENT_DAY,
    APPOINTMENT_START,
    APPOINTMENT_USE_HOUR,
} from "./appointmentHandoverCopy";
import {
    APPOINTMENT_EDITOR,
    APPOINTMENT_EDITOR_ACTIONS,
    APPOINTMENT_EDITOR_FIELDS,
    APPOINTMENT_EDITOR_LABEL,
} from "./appointmentHandoverPresentation";

interface AppointmentHourEditorProps {
    item: FutureAppointment;
    checking: boolean;
    onBack: () => void;
    onUse: (day: string, start: string) => void;
}

export const AppointmentHourEditor: React.FC<AppointmentHourEditorProps> = ({ item, checking, onBack, onUse }) => {
    const [day, setDay] = useState(() => appointmentDay(item.starts_at));
    const [start, setStart] = useState(() => appointmentHour(item.starts_at));
    const fields = useRef<HTMLDivElement>(null);
    const unchanged = day === appointmentDay(item.starts_at) && start === appointmentHour(item.starts_at);

    useEffect(() => {
        fields.current?.querySelector("button")?.focus();
    }, []);

    return (
        <div className={APPOINTMENT_EDITOR}>
            <div ref={fields} className={APPOINTMENT_EDITOR_FIELDS}>
                <div>
                    <span className={APPOINTMENT_EDITOR_LABEL}>{APPOINTMENT_DAY}</span>
                    <DatePickerButton
                        label={APPOINTMENT_DAY}
                        value={day}
                        onChange={setDay}
                        min={madridTodayDateKey()}
                        variant="form"
                        disabled={checking}
                    />
                </div>
                <FormSelect
                    label={APPOINTMENT_START}
                    options={appointmentHours(start).map((hour) => ({ value: hour, label: hour }))}
                    value={start}
                    onChange={(event) => setStart(event.target.value)}
                    disabled={checking}
                />
            </div>
            <div className={APPOINTMENT_EDITOR_ACTIONS}>
                <Button type="button" variant="ghost-primary" onClick={onBack} disabled={checking}>
                    {APPOINTMENT_BACK}
                </Button>
                <Button
                    type="button"
                    variant="ghost-primary"
                    onClick={() => onUse(day, start)}
                    disabled={unchanged}
                    isLoading={checking}
                >
                    {APPOINTMENT_USE_HOUR}
                </Button>
            </div>
        </div>
    );
};
