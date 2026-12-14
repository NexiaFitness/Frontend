/**
 * ClientSessionsWriteBar.tsx — Agendar y crear, solo con el cliente en servicio.
 */

import React from "react";
import { Calendar } from "lucide-react";
import { Button } from "@/components/ui/buttons";
import { DashboardFixedFooter } from "@/components/dashboard/shared";
import { PLATFORM_DASHBOARD_FOOTER_ROW } from "@/components/ui/forms/platformFormPresentation";

interface ClientSessionsWriteBarProps {
    readOnly: boolean;
    showCreate: boolean;
    onSchedule: () => void;
    onCreate: () => void;
    onCreateIntent: () => void;
}

export const ClientSessionsWriteBar: React.FC<ClientSessionsWriteBarProps> = ({
    readOnly,
    showCreate,
    onSchedule,
    onCreate,
    onCreateIntent,
}) => {
    if (readOnly) return null;
    return (
        <DashboardFixedFooter>
            <div className={PLATFORM_DASHBOARD_FOOTER_ROW}>
                <Button type="button" variant="ghost-primary" size="sm" onClick={onSchedule}>
                    <Calendar className="size-3.5 shrink-0" aria-hidden />
                    Agendar cita
                </Button>
                {showCreate ? (
                    <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={onCreate}
                        onMouseEnter={onCreateIntent}
                        onFocus={onCreateIntent}
                    >
                        + Crear sesión
                    </Button>
                ) : null}
            </div>
        </DashboardFixedFooter>
    );
};
