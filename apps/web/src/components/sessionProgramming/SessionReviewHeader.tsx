/**
 * SessionReviewHeader.tsx — Cabecera de la revisión: cliente, estado y siguiente paso.
 *
 * Contexto: la usa SessionReviewPage. «Programar siguiente» solo aparece si el bloque
 * tiene otro día de entreno libre; si no, dice por qué.
 *
 * @author Frontend Team
 * @since v10.5.1
 */

import React from "react";
import { CalendarPlus } from "lucide-react";
import { displaySessionTitle, formatClientIdentityLine } from "@nexia/shared";
import { useGetClientQuery } from "@nexia/shared/api/clientsApi";
import { TrainingSessionStatusBadge } from "@/components/sessions/TrainingSessionStatusBadge";
import { ClientAvatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/buttons";
import { NexiaGlassAccentRim } from "@/components/ui/surface/NexiaGlassAccentRim";
import { PlatformHeaderBackButton } from "@/components/ui/surface/PlatformHeaderBackButton";
import { cn } from "@/lib/utils";
import {
    SESSION_DETAIL_BADGE_ROW,
    SESSION_DETAIL_BODY,
    SESSION_DETAIL_CLIENT,
    SESSION_DETAIL_IDENTITY,
    SESSION_DETAIL_TITLE,
    SESSION_DETAIL_TITLE_GROUP,
} from "./detail/sessionDetailPresentation";
import {
    SESSION_REVIEW_BLOCK_SCHEDULE_COMPLETE_CHIP,
    SESSION_REVIEW_BLOCK_SCHEDULE_COMPLETE_COPY,
    SESSION_REVIEW_CLIENT_META,
    SESSION_REVIEW_HEADER_ACTIONS,
    SESSION_REVIEW_HERO,
    SESSION_REVIEW_HERO_ROW,
    SESSION_REVIEW_NO_WEEKLY_STRUCTURE_COPY,
    SESSION_REVIEW_SCHEDULE_NEXT_LABEL,
    SESSION_REVIEW_TITLE,
} from "./sessionReviewPresentation";

export const SessionReviewHeader: React.FC<{
    session: {
        session_name: string;
        session_date: string | null;
        status: string;
        session_type: string;
        client_id: number;
    };
    canScheduleNext: boolean;
    blockScheduleComplete: boolean;
    lacksWeeklyStructure: boolean;
    hasAthleteRecords: boolean | undefined;
    onBack: () => void;
    onSchedule: () => void;
}> = ({ session, canScheduleNext, blockScheduleComplete, lacksWeeklyStructure, hasAthleteRecords, onBack, onSchedule }) => {
    const { data: client, isLoading: isLoadingClient } = useGetClientQuery(session.client_id, {
        skip: !session.client_id,
    });

    const sessionTitle = displaySessionTitle(session.session_name, session.session_date);

    return (
        <header className={SESSION_REVIEW_HERO}>
            <NexiaGlassAccentRim />
            <div className={cn(SESSION_REVIEW_HERO_ROW, "relative z-[1]")}>
                <div className={cn(SESSION_DETAIL_IDENTITY, "min-w-0 flex-1")}>
                    {isLoadingClient ? (
                        <div className="size-12 shrink-0 rounded-full bg-surface-2 animate-pulse md:size-16" />
                    ) : client ? (
                        <ClientAvatar
                            clientId={client.id}
                            nombre={client.nombre}
                            apellidos={client.apellidos}
                            size="lg"
                            className="shrink-0"
                        />
                    ) : null}

                    <div className={SESSION_DETAIL_BODY}>
                        <div className={SESSION_DETAIL_TITLE_GROUP}>
                            <h1 className={cn(SESSION_REVIEW_TITLE, SESSION_DETAIL_TITLE)}>
                                {sessionTitle}
                            </h1>
                            <div className={SESSION_DETAIL_BADGE_ROW}>
                                <TrainingSessionStatusBadge session={session} hasAthleteRecords={hasAthleteRecords} />
                            </div>
                        </div>
                        {client ? (
                            <p className={cn(SESSION_REVIEW_CLIENT_META, SESSION_DETAIL_CLIENT)}>
                                {formatClientIdentityLine(client)}
                            </p>
                        ) : null}
                    </div>
                </div>

                <div className={SESSION_REVIEW_HEADER_ACTIONS}>
                    <PlatformHeaderBackButton onClick={onBack} />
                    {canScheduleNext ? (
                        <Button variant="primary" size="sm" onClick={onSchedule}>
                            <CalendarPlus className="size-3.5 shrink-0" aria-hidden />
                            {SESSION_REVIEW_SCHEDULE_NEXT_LABEL}
                        </Button>
                    ) : null}
                    {blockScheduleComplete ? (
                        <p
                            className={SESSION_REVIEW_BLOCK_SCHEDULE_COMPLETE_CHIP}
                            data-testid="session-review-block-schedule-complete"
                            role="status"
                        >
                            {lacksWeeklyStructure
                                ? SESSION_REVIEW_NO_WEEKLY_STRUCTURE_COPY
                                : SESSION_REVIEW_BLOCK_SCHEDULE_COMPLETE_COPY}
                        </p>
                    ) : null}
                </div>
            </div>
        </header>
    );
};
