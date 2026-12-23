/**
 * ClientLeaveHost.tsx — Modal de baja y el aviso de deshacer.
 * Un deshacer fallido convierte el aviso en error y se cierra a mano.
 */

import React from "react";
import { Button } from "@/components/ui/buttons";
import { Alert } from "@/components/ui/feedback";
import type { useLeaveNotice } from "@/hooks/clients/useLeaveNotice";
import { LeaveClientModal } from "./modals/LeaveClientModal";
import { LEAVE_UNDO_ACTION, LEAVE_UNDO_FAILED, LEAVE_UNDO_TITLE } from "./clientLeavePresentation";

type LeaveNotice = ReturnType<typeof useLeaveNotice>;

export const ClientLeaveHost: React.FC<{ notice: LeaveNotice }> = ({ notice }) => (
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
        {notice.undo != null && notice.undoError != null ? (
            <Alert
                variant="error"
                title={LEAVE_UNDO_FAILED}
                description={notice.undoError}
                onDismiss={notice.dismissUndo}
            />
        ) : notice.undo != null ? (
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
        ) : null}
    </>
);
