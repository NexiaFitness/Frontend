/**
 * LeaveClientModal.tsx — Motivo obligatorio y confirmación de la baja.
 * Si tiene citas por delante lo avisa: la baja no las cancela.
 * Sin motivo no se confirma. «Prefiere no decirlo» es un motivo.
 */

import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { LEAVE_REASONS, selectOrgRole, type LeaveReason } from "@nexia/shared";
import { APPOINTMENTS_FAILED, leavingBody, releasedTitle } from "@/components/organization/appointmentHandoverCopy";
import { Alert } from "@/components/ui/feedback";
import { FormSelect, Input } from "@/components/ui/forms";
import {
    NexiaPremiumConfirmModal,
    NEXIA_PREMIUM_MODAL_ENTITY_EMPHASIS_CLASS,
} from "@/components/ui/modals";
import {
    LEAVE_COMPANY_BODY,
    LEAVE_CONFIRM,
    LEAVE_LOADING,
    LEAVE_PERSONAL_BODY,
    LEAVE_REASON_OPTIONS,
    LEAVE_TITLE,
    NOTE_LABEL,
    REASON_HINT,
    REASON_LABEL,
    REASON_PLACEHOLDER,
} from "../clientLeavePresentation";

interface LeaveClientModalProps {
    isOpen: boolean;
    name: string;
    personal: boolean;
    /** Citas que tiene por delante. */
    appointments: number;
    appointmentsFailed: boolean;
    isLoading: boolean;
    error: string | null;
    onClose: () => void;
    onConfirm: (reason: LeaveReason, note: string) => void;
}

function readReason(value: string): LeaveReason | null {
    return (LEAVE_REASONS as readonly string[]).includes(value) ? (value as LeaveReason) : null;
}

export const LeaveClientModal: React.FC<LeaveClientModalProps> = ({
    isOpen,
    name,
    personal,
    appointments,
    appointmentsFailed,
    isLoading,
    error,
    onClose,
    onConfirm,
}) => {
    const [reason, setReason] = useState<LeaveReason | null>(null);
    const [note, setNote] = useState("");
    const orgRole = useSelector(selectOrgRole);
    const ownAgenda = personal || orgRole === "trainer";

    useEffect(() => {
        if (!isOpen) return;
        setReason(null);
        setNote("");
    }, [isOpen]);

    return (
        <NexiaPremiumConfirmModal
            isOpen={isOpen}
            onClose={onClose}
            onConfirm={() => {
                if (reason != null) onConfirm(reason, note);
            }}
            isLoading={isLoading}
            loadingConfirmLabel={LEAVE_LOADING}
            title={LEAVE_TITLE}
            confirmLabel={LEAVE_CONFIRM}
            confirmVariant="destructive"
            confirmDisabled={reason == null}
            description={
                <>
                    <span className={NEXIA_PREMIUM_MODAL_ENTITY_EMPHASIS_CLASS}>{name}</span>
                    {". "}
                    {personal ? LEAVE_PERSONAL_BODY : LEAVE_COMPANY_BODY}
                </>
            }
            bodyContent={
                <div className="space-y-3">
                    {appointments > 0 ? (
                        <Alert
                            variant="warning"
                            compact
                            title={releasedTitle(appointments, 1)}
                            description={leavingBody(appointments, ownAgenda)}
                        />
                    ) : null}
                    {appointmentsFailed ? <Alert variant="warning" compact title={APPOINTMENTS_FAILED} /> : null}
                    <FormSelect
                        label={REASON_LABEL}
                        required
                        value={reason ?? ""}
                        placeholder={REASON_PLACEHOLDER}
                        options={LEAVE_REASON_OPTIONS}
                        helperText={REASON_HINT}
                        onChange={(event) => setReason(readReason(event.target.value))}
                    />
                    {reason === "other" ? (
                        <Input
                            label={NOTE_LABEL}
                            value={note}
                            maxLength={200}
                            onChange={(event) => setNote(event.target.value)}
                        />
                    ) : null}
                    {error ? (
                        <p role="alert" className="text-sm text-destructive">
                            {error}
                        </p>
                    ) : null}
                </div>
            }
        />
    );
};
