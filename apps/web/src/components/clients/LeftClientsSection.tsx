/**
 * LeftClientsSection.tsx — Bajas plegadas, fuera del total.
 */

import React, { useState } from "react";
import { Link } from "react-router-dom";
import { getMutationErrorMessage, useReactivateClientMutation } from "@nexia/shared";
import { Button } from "@/components/ui/buttons";
import { NexiaPremiumConfirmModal } from "@/components/ui/modals";
import {
    CLIENT_LIST_LEFT_NAME,
    CLIENT_LIST_LEFT_RECORD_LINK,
    CLIENT_LIST_LEFT_ROW,
    CLIENT_LIST_LEFT_SECTION,
    CLIENT_LIST_LEFT_SUMMARY,
} from "./clientListPresentation";
import {
    LEFT_SECTION_TITLE,
    LEFT_VIEW_RECORD,
    REACTIVATE_BODY,
    REACTIVATE_TITLE,
} from "./clientLeavePresentation";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";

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
        <details className={CLIENT_LIST_LEFT_SECTION}>
            <NexiaGlassAccentRim />
            <summary className={CLIENT_LIST_LEFT_SUMMARY}>
                {`${LEFT_SECTION_TITLE} (${people.length})`}
            </summary>
            <ul className="divide-y divide-border/80 border-t border-border/80">
                {people.map((person) => (
                    <li key={person.id} className={CLIENT_LIST_LEFT_ROW}>
                        <div className="min-w-0 flex-1">
                            <p className={CLIENT_LIST_LEFT_NAME}>
                                {`${person.nombre} ${person.apellidos}`.trim()}
                            </p>
                            <Link
                                to={`/dashboard/clients/${person.id}`}
                                className={CLIENT_LIST_LEFT_RECORD_LINK}
                            >
                                {LEFT_VIEW_RECORD}
                            </Link>
                        </div>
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
