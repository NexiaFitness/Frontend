/**
 * LeaveClientModal.tsx — Motivo opcional y confirmación de la baja.
 */

import React, { useEffect, useState } from "react";
import type { LeaveReason } from "@nexia/shared";
import { FormSelect, Input } from "@/components/ui/forms";
import {
    NexiaPremiumConfirmModal,
    NEXIA_PREMIUM_MODAL_ENTITY_EMPHASIS_CLASS,
} from "@/components/ui/modals";
import {
    LEAVE_COMPANY_BODY,
    LEAVE_CONFIRM,
    LEAVE_PERSONAL_BODY,
    LEAVE_REASON_OPTIONS,
    LEAVE_TITLE,
    NOTE_LABEL,
    REASON_LABEL,
    REASON_NONE,
} from "../clientLeavePresentation";

interface LeaveClientModalProps {
    isOpen: boolean;
    name: string;
    personal: boolean;
    isLoading: boolean;
    error: string | null;
    onClose: () => void;
    onConfirm: (reason: LeaveReason | "", note: string) => void;
}

export const LeaveClientModal: React.FC<LeaveClientModalProps> = ({
    isOpen,
    name,
    personal,
    isLoading,
    error,
    onClose,
    onConfirm,
}) => {
    const [reason, setReason] = useState<LeaveReason | "">("");
    const [note, setNote] = useState("");

    useEffect(() => {
        if (!isOpen) return;
        setReason("");
        setNote("");
    }, [isOpen]);

    return (
        <NexiaPremiumConfirmModal
            isOpen={isOpen}
            onClose={onClose}
            onConfirm={() => onConfirm(reason, note)}
            isLoading={isLoading}
            loadingConfirmLabel="Dando de baja…"
            title={LEAVE_TITLE}
            confirmLabel={LEAVE_CONFIRM}
            confirmVariant="destructive"
            description={
                <>
                    <span className={NEXIA_PREMIUM_MODAL_ENTITY_EMPHASIS_CLASS}>{name}</span>
                    {". "}
                    {personal ? LEAVE_PERSONAL_BODY : LEAVE_COMPANY_BODY}
                </>
            }
            bodyContent={
                <div className="space-y-3">
                    <FormSelect
                        label={REASON_LABEL}
                        value={reason}
                        options={[{ value: "", label: REASON_NONE }, ...LEAVE_REASON_OPTIONS]}
                        onChange={(event) => setReason(event.target.value as LeaveReason | "")}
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
