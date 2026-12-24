/**
 * AppointmentLeavePromptHost — Modal global al salir con cita sin guardar.
 */

import { useEffect, useState } from "react";
import { DiscardUnsavedChangesModal } from "@/components/ui/modals";
import {
    resolveAppointmentLeavePrompt,
    subscribeAppointmentLeavePrompt,
} from "@/lib/appointmentLeaveGuard";

export function AppointmentLeavePromptHost(): JSX.Element {
    const [open, setOpen] = useState(false);

    useEffect(() => subscribeAppointmentLeavePrompt(() => setOpen(true)), []);

    return (
        <DiscardUnsavedChangesModal
            isOpen={open}
            onConfirm={() => {
                setOpen(false);
                resolveAppointmentLeavePrompt(true);
            }}
            onCancel={() => {
                setOpen(false);
                resolveAppointmentLeavePrompt(false);
            }}
        />
    );
}