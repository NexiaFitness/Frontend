/**
 * LeftClientsSection.tsx — Bajas plegadas, fuera del total.
 */

import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { returnToStateFromView } from "@/lib/sessionDetailNavigation";
import { Button } from "@/components/ui/buttons";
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
    REACTIVATE_TITLE,
} from "./clientLeavePresentation";
import { ReactivateClientFlow } from "./ReactivateClientFlow";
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
    const location = useLocation();

    if (people.length === 0) return null;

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
                                state={returnToStateFromView(location)}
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
            {pending != null ? (
                <ReactivateClientFlow
                    orgId={orgId}
                    client={{ id: pending.id, name: `${pending.nombre} ${pending.apellidos}`.trim() }}
                    onClose={() => setPending(null)}
                />
            ) : null}
        </details>
    );
};
