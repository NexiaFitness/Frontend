/**
 * ClientLeaveHost.tsx — Modal de baja y el aviso de deshacer.
 * Un deshacer fallido convierte el aviso en error y se cierra a mano.
 * El aviso dura ocho segundos y la baja se pide desde el final de la ficha: al salir se trae a la
 * vista, sin contar con el foco, porque en un iPhone tocar un botón no se lo da.
 */

import React, { useEffect, useRef } from "react";
import { Button } from "@/components/ui/buttons";
import { Alert } from "@/components/ui/feedback";
import { scrollDashboardMainToElement } from "@/lib/dashboardScroll";
import type { useLeaveNotice } from "@/hooks/clients/useLeaveNotice";
import { LeaveClientModal } from "./modals/LeaveClientModal";
import { LEAVE_UNDO_ACTION, LEAVE_UNDO_FAILED, LEAVE_UNDO_TITLE } from "./clientLeavePresentation";

type LeaveNotice = ReturnType<typeof useLeaveNotice>;

export const ClientLeaveHost: React.FC<{ notice: LeaveNotice }> = ({ notice }) => {
    const undoRef = useRef<HTMLDivElement>(null);
    const undoId = notice.undo?.eventId;

    useEffect(() => {
        if (undoId != null && undoRef.current) scrollDashboardMainToElement(undoRef.current);
    }, [undoId]);

    return (
        <>
            <LeaveClientModal
                isOpen={notice.target != null}
                name={notice.target?.name ?? ""}
                personal={notice.target?.personal === true}
                appointments={notice.ahead.items.length}
                appointmentsFailed={notice.ahead.failed}
                isLoading={notice.leaving}
                error={notice.error}
                onClose={notice.close}
                onConfirm={(reason, note) => void notice.confirm(reason, note)}
            />
            {notice.undo != null ? (
                <div ref={undoRef} className="mb-6">
                    {notice.undoError != null ? (
                        <Alert
                            variant="error"
                            title={LEAVE_UNDO_FAILED}
                            description={notice.undoError}
                            onDismiss={notice.dismissUndo}
                        />
                    ) : (
                        <Alert
                            variant="success"
                            title={LEAVE_UNDO_TITLE}
                            action={
                                <Button
                                    type="button"
                                    variant="ghost-primary"
                                    onClick={() => void notice.undoNow()}
                                    disabled={notice.undoing}
                                >
                                    {LEAVE_UNDO_ACTION}
                                </Button>
                            }
                        />
                    )}
                </div>
            ) : null}
        </>
    );
};
