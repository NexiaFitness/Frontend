/**
 * LeftClientsSection.tsx — Bajas plegadas, fuera del total.
 */

import React, { useState } from "react";
import { getMutationErrorMessage, useReactivateClientMutation } from "@nexia/shared";
import { Button } from "@/components/ui/buttons";
import { NexiaPremiumConfirmModal } from "@/components/ui/modals";
import {
    LEFT_SECTION_TITLE,
    REACTIVATE_BODY,
    REACTIVATE_TITLE,
} from "./clientLeavePresentation";

export interface LeftPerson {
    id: number;
    nombre: string;
    apellidos: string;
}

interface LeftClientsSectionProps {
    orgId: number;
    people: LeftPerson[];
}

export const LeftClientsSection: React.FC<LeftClientsSectionProps> = ({ orgId, people }) => {
    const [pending, setPending] = useState<LeftPerson | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [reactivate, state] = useReactivateClientMutation();

    if (people.length === 0) return null;

    async function confirm() {
        if (pending == null) return;
        setError(null);
        try {
            await reactivate({
                orgId,
                clientId: pending.id,
                requestId: crypto.randomUUID(),
            }).unwrap();
            setPending(null);
        } catch (caught) {
            setError(getMutationErrorMessage(caught));
        }
    }

    return (
        <details className="rounded-lg border border-border bg-surface">
            <summary className="cursor-pointer px-4 py-3 text-sm font-medium">
                {`${LEFT_SECTION_TITLE} (${people.length})`}
            </summary>
            <ul className="divide-y divide-border border-t border-border">
                {people.map((person) => (
                    <li key={person.id} className="flex items-center justify-between gap-3 px-4 py-3">
                        <span className="text-sm">{`${person.nombre} ${person.apellidos}`.trim()}</span>
                        <Button type="button" variant="ghost-primary" onClick={() => setPending(person)}>
                            {REACTIVATE_TITLE}
                        </Button>
                    </li>
                ))}
            </ul>
            <NexiaPremiumConfirmModal
                isOpen={pending != null}
                onClose={() => {
                    if (state.isLoading) return;
                    setPending(null);
                    setError(null);
                }}
                onConfirm={() => void confirm()}
                isLoading={state.isLoading}
                title={REACTIVATE_TITLE}
                confirmLabel={REACTIVATE_TITLE}
                description={
                    pending == null
                        ? REACTIVATE_BODY
                        : `${pending.nombre} ${pending.apellidos}. ${REACTIVATE_BODY}`
                }
                bodyContent={
                    error ? (
                        <p role="alert" className="text-sm text-destructive">
                            {error}
                        </p>
                    ) : null
                }
            />
        </details>
    );
};
