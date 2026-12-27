/**
 * SessionAthleteFeedback.tsx — Cómo le fue al atleta en esta sesión.
 *
 * Contexto: detalle de sesión del entrenador. Lee el feedback que envió el atleta.
 * No usa `actual_intensity` ni `notes` de la sesión: la primera la calcula el
 * servidor y las segundas las escribe el entrenador.
 *
 * @author Frontend Team
 * @since v10.4.2
 */

import React from "react";
import { MessageSquare } from "lucide-react";
import { useGetSessionFeedbackQuery } from "@nexia/shared/api/trainingSessionsApi";
import {
    SESSION_DETAIL_FEEDBACK,
    SESSION_DETAIL_FEEDBACK_RATINGS,
    SESSION_DETAIL_FEEDBACK_TITLE,
} from "./sessionDetailPresentation";

export interface SessionAthleteFeedbackProps {
    sessionId: number;
}

export const SessionAthleteFeedback: React.FC<SessionAthleteFeedbackProps> = ({ sessionId }) => {
    // 404 es «sin feedback»: no hay nada que enseñar.
    const { currentData: feedback } = useGetSessionFeedbackQuery(sessionId, { skip: sessionId <= 0 });
    if (!feedback) return null;

    const ratings = [
        { label: "Esfuerzo", value: feedback.perceived_effort },
        { label: "Fatiga", value: feedback.fatigue_level },
    ].filter((rating) => rating.value != null);
    const pain = feedback.pain_or_discomfort?.trim();
    const notes = feedback.notes?.trim();
    if (ratings.length === 0 && !pain && !notes) return null;

    return (
        <section className={SESSION_DETAIL_FEEDBACK} aria-label="Valoración del atleta">
            <h2 className={SESSION_DETAIL_FEEDBACK_TITLE}>
                <MessageSquare className="size-4 text-primary" aria-hidden />
                Valoración del atleta
            </h2>
            {ratings.length > 0 ? (
                <dl className={SESSION_DETAIL_FEEDBACK_RATINGS}>
                    {ratings.map((rating) => (
                        <div key={rating.label} className="flex gap-1.5">
                            <dt className="text-muted-foreground">{rating.label}</dt>
                            <dd className="font-semibold tabular-nums">{rating.value} de 10</dd>
                        </div>
                    ))}
                </dl>
            ) : null}
            {pain ? <p className="text-sm">Molestias: {pain}</p> : null}
            {notes ? <p className="whitespace-pre-wrap text-sm">{notes}</p> : null}
        </section>
    );
};
